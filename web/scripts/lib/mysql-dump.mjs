import fs from "node:fs";
import readline from "node:readline";

function decodeEscapedCharacter(value) {
  switch (value) {
    case "0":
      return "\0";
    case "b":
      return "\b";
    case "n":
      return "\n";
    case "r":
      return "\r";
    case "t":
      return "\t";
    case "Z":
      return "\x1a";
    default:
      return value;
  }
}

function parseTuple(tupleSql) {
  const values = [];
  let index = 1;

  while (index < tupleSql.length - 1) {
    while (tupleSql[index] === " " || tupleSql[index] === "\t") {
      index += 1;
    }

    if (tupleSql[index] === "'") {
      index += 1;
      let value = "";

      while (index < tupleSql.length) {
        const character = tupleSql[index];

        if (character === "\\") {
          value += decodeEscapedCharacter(tupleSql[index + 1] ?? "");
          index += 2;
          continue;
        }

        if (character === "'") {
          index += 1;
          break;
        }

        value += character;
        index += 1;
      }

      values.push(value);
    } else {
      const start = index;

      while (index < tupleSql.length - 1 && tupleSql[index] !== ",") {
        index += 1;
      }

      const rawToken = tupleSql.slice(start, index).trim();

      if (rawToken === "NULL") {
        values.push(null);
      } else if (rawToken.length) {
        values.push(rawToken);
      } else {
        values.push("");
      }
    }

    while (tupleSql[index] === " " || tupleSql[index] === "\t") {
      index += 1;
    }

    if (tupleSql[index] === ",") {
      index += 1;
    }
  }

  return values;
}

function splitInsertTuples(valuesSql) {
  const tuples = [];
  let quoteOpen = false;
  let escapeNext = false;
  let depth = 0;
  let tupleStart = -1;

  for (let index = 0; index < valuesSql.length; index += 1) {
    const character = valuesSql[index];

    if (escapeNext) {
      escapeNext = false;
      continue;
    }

    if (character === "\\") {
      escapeNext = true;
      continue;
    }

    if (character === "'") {
      quoteOpen = !quoteOpen;
      continue;
    }

    if (quoteOpen) {
      continue;
    }

    if (character === "(") {
      if (depth === 0) {
        tupleStart = index;
      }

      depth += 1;
      continue;
    }

    if (character === ")") {
      depth -= 1;

      if (depth === 0 && tupleStart >= 0) {
        tuples.push(valuesSql.slice(tupleStart, index + 1));
        tupleStart = -1;
      }
    }
  }

  return tuples;
}

function finalizeInsert(tableName, sql, accumulator) {
  const marker = " VALUES ";
  const markerIndex = sql.indexOf(marker);

  if (markerIndex === -1) {
    return;
  }

  const valuesSql = sql.slice(markerIndex + marker.length).replace(/;\s*$/, "");
  const tuples = splitInsertTuples(valuesSql);
  const rows = tuples.map((tuple) => parseTuple(tuple));

  if (!accumulator[tableName]) {
    accumulator[tableName] = [];
  }

  accumulator[tableName].push(...rows);
}

export async function loadMysqlDumpTables(filePath, tableNames) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Source dump not found: ${filePath}`);
  }

  const requestedTables = new Set(tableNames);
  const result = Object.fromEntries([...requestedTables].map((tableName) => [tableName, []]));
  const stream = fs.createReadStream(filePath, "utf8");
  const reader = readline.createInterface({
    input: stream,
    crlfDelay: Infinity,
  });

  let activeTable = null;
  let activeSql = "";

  for await (const line of reader) {
    if (!activeTable) {
      const match = line.match(/^INSERT INTO `([^`]+)` VALUES /);

      if (!match) {
        continue;
      }

      if (!requestedTables.has(match[1])) {
        continue;
      }

      activeTable = match[1];
      activeSql = line;

      if (line.trim().endsWith(";")) {
        finalizeInsert(activeTable, activeSql, result);
        activeTable = null;
        activeSql = "";
      }

      continue;
    }

    activeSql += line;

    if (line.trim().endsWith(";")) {
      finalizeInsert(activeTable, activeSql, result);
      activeTable = null;
      activeSql = "";
    }
  }

  return result;
}
