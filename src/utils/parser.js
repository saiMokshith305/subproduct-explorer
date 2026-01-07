// ============================================================================
// PARSER UTILITIES
// ============================================================================

/**
 * Tokenizes the .export file into lines and tracks position
 */
class ExportTokenizer {
  constructor(content) {
    this.lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    this.position = 0;
  }

  peek() {
    return this.lines[this.position] || null;
  }

  next() {
    return this.lines[this.position++] || null;
  }

  hasMore() {
    return this.position < this.lines.length;
  }

  skipEmpty() {
    while (this.hasMore() && !this.peek()) {
      this.position++;
    }
  }
}

/**
 * Parses a single property line: key = value
 * Now handles property names with dots like "ruleModelSet.ruleModels"
 */
function parseProperty(line) {
  // Handle multiline script reference: script =multiline= reference.path
  const multilineMatch = line.match(/^([\w.]+)\s*=multiline=\s*(.+)$/);
  if (multilineMatch) {
    return {
      key: multilineMatch[1],
      value: multilineMatch[2],
      isMultilineRef: true
    };
  }

  // Normal property: key = value (now allows dots in key names)
  const match = line.match(/^([\w.]+)\s*=\s*(.*)$/);
  if (!match) return null;

  const [, key, rawValue] = match;
  
  // Skip null values
  if (rawValue === 'null') {
    return null;
  }

  // Parse value types
  let value = rawValue;
  if (rawValue === 'true') value = true;
  else if (rawValue === 'false') value = false;
  else if (!isNaN(rawValue) && rawValue !== '') value = Number(rawValue);

  return { key, value, isMultilineRef: false };
}

/**
 * Parses an array block: [begin] ... [end]
 */
function parseArray(tokenizer) {
  const arr = [];
  
  // Expect [begin]
  const beginLine = tokenizer.next();
  if (beginLine !== '[begin]') {
    throw new Error(`Expected [begin], got: ${beginLine}`);
  }

  while (tokenizer.hasMore()) {
    const line = tokenizer.peek();

    // End of array
    if (line === '[end]') {
      tokenizer.next();
      break;
    }

    // Empty array
    if (!line) {
      tokenizer.next();
      continue;
    }

    // Array element (object with class name)
    if (line.startsWith('com.entsia')) {
      tokenizer.next(); // consume class name
      const obj = parseObject(tokenizer);
      arr.push(obj);
    } else {
      tokenizer.next(); // Skip unexpected lines
    }
  }

  return arr;
}

/**
 * Parses an object block: {begin} ... {end}
 */
function parseObject(tokenizer) {
  const obj = {};
  
  // Expect {begin}
  const beginLine = tokenizer.next();
  if (beginLine !== '{begin}') {
    throw new Error(`Expected {begin}, got: ${beginLine}`);
  }

  let lastPropertyKey = null;

  while (tokenizer.hasMore()) {
    const line = tokenizer.peek();

    // End of object
    if (line === '{end}') {
      tokenizer.next();
      break;
    }

    // Array starts here - associate with last property
    if (line === '[begin]') {
      if (lastPropertyKey) {
        obj[lastPropertyKey] = parseArray(tokenizer);
        lastPropertyKey = null;
      } else {
        // Array without a property name, skip it
        parseArray(tokenizer);
      }
      continue;
    }

    // Nested object (class definition line)
    if (line.startsWith('com.entsia')) {
      tokenizer.next();
      const nestedObj = parseObject(tokenizer);
      // If we have a lastPropertyKey, this nested object belongs to it
      if (lastPropertyKey) {
        obj[lastPropertyKey] = nestedObj;
        lastPropertyKey = null;
      } else {
        obj._nestedObject = nestedObj;
      }
      continue;
    }

    // Property line
    const prop = parseProperty(line);
    if (prop) {
      tokenizer.next();
      
      // Check if next line is an array or nested object
      const nextLine = tokenizer.peek();
      
      if (nextLine === '[begin]') {
        // This property is followed by an array
        lastPropertyKey = prop.key;
      } else if (nextLine && nextLine.startsWith('com.entsia')) {
        // This property is followed by a nested object
        lastPropertyKey = prop.key;
      } else {
        // Regular property with a value
        obj[prop.key] = prop.isMultilineRef ? { _multilineRef: prop.value } : prop.value;
        lastPropertyKey = null;
      }
    } else {
      tokenizer.next(); // Skip unparseable lines
    }
  }

  return obj;
}

function isActive(item) {
  return item.endVersionNumber === undefined || item.endVersionNumber === null;
}


// ============================================================================
// SCRIPT MERGER & CROSS-REFERENCE BUILDER
// ============================================================================

/**
 * Merges multiline scripts into rules and calculations
 */
function mergeScripts(items, scripts) {
  return items.map(item => {
    if (item.script && typeof item.script === 'object' && item.script._multilineRef) {
      // Extract the script key from the reference path
      // Format: multiline.data.{subProductKey}.{scriptKey}.script
      const refPath = item.script._multilineRef;
      const parts = refPath.split('.');
      const scriptKey = parts[parts.length - 2]; // Get the second-to-last part
      
      return {
        ...item,
        script: scripts[scriptKey] || '',
        scriptRef: refPath
      };
    }
    return item;
  });
}

/**
 * Builds flat indexes for quick lookups
 */
function buildIndexes(result) {
  const indexes = {
    attributesByKey: {},
    attributesById: {},
    attributesByReference: {},
    rulesByKey: {},
    rulesById: {},
    rulesByReference: {},
    calculationsByKey: {},
    calculationsById: {},
    calculationsByReference: {},
    availabilitiesById: {},
    availabilitiesByReference: {},
    entitiesByKey: {},
    entitiesById: {},
    entitiesByReference: {}
  };

  // Index all attributes from all entities
  result.riskEntities.forEach(entity => {
    // Index entity
    if (entity.dictionaryKey) indexes.entitiesByKey[entity.dictionaryKey] = entity;
    if (entity.uniqueId) indexes.entitiesById[entity.uniqueId] = entity;
    if (entity.reference) indexes.entitiesByReference[entity.reference] = entity;

    // Index attributes
    if (entity.attributeModels && Array.isArray(entity.attributeModels)) {
      entity.attributeModels.forEach(attr => {
        const attrWithEntity = { ...attr, parentEntity: entity.dictionaryKey };
        
        if (attr.dictionaryKey) indexes.attributesByKey[attr.dictionaryKey] = attrWithEntity;
        if (attr.uniqueId) indexes.attributesById[attr.uniqueId] = attrWithEntity;
        if (attr.reference) indexes.attributesByReference[attr.reference] = attrWithEntity;
      });
    }
  });

  // Index rules
  result.rules.forEach(rule => {
    if (rule.dictionaryKey) indexes.rulesByKey[rule.dictionaryKey] = rule;
    if (rule.uniqueId) indexes.rulesById[rule.uniqueId] = rule;
    if (rule.reference) indexes.rulesByReference[rule.reference] = rule;
  });

  // Index calculations
  result.calculations.forEach(calc => {
    if (calc.dictionaryKey) indexes.calculationsByKey[calc.dictionaryKey] = calc;
    if (calc.uniqueId) indexes.calculationsById[calc.uniqueId] = calc;
    if (calc.reference) indexes.calculationsByReference[calc.reference] = calc;
  });

  // Index availabilities
  result.availabilities.forEach(avail => {
    if (avail.uniqueId) indexes.availabilitiesById[avail.uniqueId] = avail;
    if (avail.reference) indexes.availabilitiesByReference[avail.reference] = avail;
  });

  return indexes;
}

/**
 * Scans scripts for attribute dictionaryKey usage
 */
function findAttributeInScript(script, attributeKey) {
  if (!script || typeof script !== 'string') return false;
  
  // Simple word boundary check for the dictionaryKey
  const regex = new RegExp(`\\b${attributeKey}\\b`);
  return regex.test(script);
}

/**
 * Extracts attribute references from availability expressions
 */
function extractAttributesFromAvailability(availability, indexes) {
  const attributeRefs = new Set();
  
  // Check availability expressions
  if (availability.availabilityExpressionModels && Array.isArray(availability.availabilityExpressionModels)) {
    availability.availabilityExpressionModels.forEach(expr => {
      // Check various attribute reference fields
      if (expr.policyAttribute) {
        // This is a REFERENCE, find the attribute with this reference
        const attr = indexes.attributesByReference[expr.policyAttribute];
        if (attr && attr.dictionaryKey) {
          attributeRefs.add(attr.dictionaryKey);
        }
      }
      
      if (expr.attributeModelRef) {
        // This is a uniqueId
        const attr = indexes.attributesById[expr.attributeModelRef];
        if (attr && attr.dictionaryKey) {
          attributeRefs.add(attr.dictionaryKey);
        }
      }

      // Also check other attribute fields
      ['claimAttribute', 'claimSectionAttribute', 'policySectionAttribute', 'partyAttribute']
        .forEach(field => {
          if (expr[field]) {
            const attr = indexes.attributesByReference[expr[field]];
            if (attr && attr.dictionaryKey) {
              attributeRefs.add(attr.dictionaryKey);
            }
          }
        });
    });
  }

  // Check nested availabilities (recursive)
  if (availability.availabilityModels && Array.isArray(availability.availabilityModels)) {
    availability.availabilityModels.forEach(nestedAvail => {
      const nestedRefs = extractAttributesFromAvailability(nestedAvail, indexes);
      nestedRefs.forEach(ref => attributeRefs.add(ref));
    });
  }

  return attributeRefs;
}

/**
 * Builds cross-references: which attributes are used where
 */
function buildCrossReferences(result, indexes) {
  const crossRefs = {
    attributeUsage: {}
  };

  // Initialize usage tracking for all attributes
  Object.keys(indexes.attributesByKey).forEach(attrKey => {
    crossRefs.attributeUsage[attrKey] = {
      rules: [],
      calculations: [],
      availabilities: []
    };
  });

  // Scan all rules for attribute usage
  result.rules.forEach(rule => {
    if (rule.script) {
      Object.keys(indexes.attributesByKey).forEach(attrKey => {
        if (findAttributeInScript(rule.script, attrKey)) {
          crossRefs.attributeUsage[attrKey].rules.push(rule.uniqueId);
        }
      });
    }
  });

  // Scan all calculations for attribute usage
  result.calculations.forEach(calc => {
    if (calc.script) {
      Object.keys(indexes.attributesByKey).forEach(attrKey => {
        if (findAttributeInScript(calc.script, attrKey)) {
          crossRefs.attributeUsage[attrKey].calculations.push(calc.uniqueId);
        }
      });
    }
  });

  // Scan all availabilities for attribute references
  result.availabilities.forEach(avail => {
    const referencedAttrs = extractAttributesFromAvailability(avail, indexes);
    referencedAttrs.forEach(attrKey => {
      if (crossRefs.attributeUsage[attrKey]) {
        crossRefs.attributeUsage[attrKey].availabilities.push(avail.uniqueId);
      }
    });
  });

  return crossRefs;
}
// ============================================================================
// MAIN PARSER
// ============================================================================

/**
 * Parses the entire .export file
 */
/**
 * Parses the entire .export file
 */
/**
 * Parses the entire .export file
 */
export function parseExportFile(content) {
  console.log('🚀 Starting parse...');
  console.log('File length:', content.length);
  
  const tokenizer = new ExportTokenizer(content);
  const result = {
    subProduct: {},
    riskEntities: [],
    rules: [],
    calculations: [],
    availabilities: [],
    layouts: [],
    channelLayouts: [],
    scripts: {},
    _indexes: {},
    _crossRefs: {}
  };

  let mainSubProductData = null;

  while (tokenizer.hasMore()) {
    const line = tokenizer.peek();
    console.log('Processing line:', line?.substring(0, 50));

    // Main SubProduct object
    if (line && line.startsWith('com.entsia.pipeline.boomer.client.data.subproduct.SubProductDto')) {
      console.log('📦 Parsing SubProduct...');
      tokenizer.next();
      mainSubProductData = parseObject(tokenizer);
      console.log('✅ SubProduct parsed');
      
      // Extract basic subproduct info
      result.subProduct = {
        uniqueId: mainSubProductData.uniqueId,
        dictionaryKey: mainSubProductData.dictionaryKey,
        name: mainSubProductData.name,
        reference: mainSubProductData.reference,
        revisionNumber: mainSubProductData.revisionNumber,
        statusCode: mainSubProductData.statusCode,
        subProductSet: mainSubProductData.subProductSet,
        supportEndorsements: mainSubProductData.supportEndorsements,
        targetCode: mainSubProductData.targetCode,
        typeCode: mainSubProductData.typeCode
      };

      console.log('📋 Extracting nested arrays...');
      
      // Extract nested arrays
      if (mainSubProductData.availabilityModels) {
        console.log('  - Availabilities:', mainSubProductData.availabilityModels.length);
        result.availabilities = mainSubProductData.availabilityModels;
      }

      if (mainSubProductData.riskEntityModels) {
        console.log('  - Risk Entities:', mainSubProductData.riskEntityModels.length);
        result.riskEntities = mainSubProductData.riskEntityModels;
      }

      if (mainSubProductData.channelLayouts) {
        console.log('  - Channel Layouts:', mainSubProductData.channelLayouts.length);
        result.channelLayouts = mainSubProductData.channelLayouts;
      }

      if (mainSubProductData.layoutSets) {
        console.log('  - Layouts:', mainSubProductData.layoutSets.length);
        result.layouts = mainSubProductData.layoutSets;
      }

      // Extract calculationModelSet.calculationModels
      if (mainSubProductData['calculationModelSet.calculationModels']) {
        console.log('  - Calculations:', mainSubProductData['calculationModelSet.calculationModels'].length);
        result.calculations = mainSubProductData['calculationModelSet.calculationModels'];
      }

      // Extract ruleModelSet.ruleModels
      if (mainSubProductData['ruleModelSet.ruleModels']) {
        console.log('  - Rules:', mainSubProductData['ruleModelSet.ruleModels'].length);
        result.rules = mainSubProductData['ruleModelSet.ruleModels'];
      }
      
      continue;
    }

    // Multiline script definition
    if (line && line.startsWith('multiline.')) {
      const scriptMatch = line.match(/^multiline\.(\w+)\.(\w+)\.script\s*=$/);
      if (scriptMatch) {
        const [, subProductKey, scriptKey] = scriptMatch;
        console.log('📜 Parsing script:', scriptKey);
        tokenizer.next();
        
        const scriptLines = [];
        const beginLine = tokenizer.next();
        if (beginLine === '{begin}') {
          while (tokenizer.hasMore()) {
            const scriptLine = tokenizer.next();
            if (scriptLine === '{end}') break;
            scriptLines.push(scriptLine);
          }
        }
        
        result.scripts[scriptKey] = scriptLines.join('\n');
        console.log('  ✅ Script parsed:', scriptKey);
      }
      continue;
    }

    tokenizer.next();
  }

  // POST-PROCESSING: Merge scripts and build indexes
  console.log('🔧 Post-processing: Merging scripts...');
  result.rules = mergeScripts(result.rules, result.scripts);
  result.calculations = mergeScripts(result.calculations, result.scripts);
  console.log('  ✅ Scripts merged');

  result.rules = result.rules.filter(isActive);
  result.calculations = result.calculations.filter(isActive);

  console.log('🔧 Post-processing: Building indexes...');
  result._indexes = buildIndexes(result);
  console.log('  ✅ Indexes built');

  console.log('🔧 Post-processing: Building cross-references...');
  result._crossRefs = buildCrossReferences(result, result._indexes);
  console.log('  ✅ Cross-references built');

  console.log('✅ Parse complete!');
  return result;
}
