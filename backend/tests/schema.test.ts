import { describe, expect, it } from "vitest";
import { typeDefs } from "../src/schema";

/**
 * GraphQL Schema tests ensure the type definitions remain stable.
 * Snapshot tests capture the overall schema and individual components
 * to detect unintended changes.
 */

describe("GraphQL Schema", () => {
  describe("Snapshot Tests", () => {
    it("matches snapshot for complete schema definition", () => {
      expect(typeDefs).toMatchSnapshot();
    });

    it("matches snapshot for type definitions structure", () => {
      // Extract all type definitions
      const typePattern = /type\s+(\w+)\s*{/g;
      const types = [];
      let match;
      
      while ((match = typePattern.exec(typeDefs)) !== null) {
        types.push(match[1]);
      }

      expect(types).toMatchSnapshot();
    });

    it("matches snapshot for input definitions structure", () => {
      // Extract all input definitions
      const inputPattern = /input\s+(\w+)\s*{/g;
      const inputs = [];
      let match;
      
      while ((match = inputPattern.exec(typeDefs)) !== null) {
        inputs.push(match[1]);
      }

      expect(inputs).toMatchSnapshot();
    });

    it("matches snapshot for enum definitions structure", () => {
      // Extract all enum definitions
      const enumPattern = /enum\s+(\w+)\s*{/g;
      const enums = [];
      let match;
      
      while ((match = enumPattern.exec(typeDefs)) !== null) {
        enums.push(match[1]);
      }

      expect(enums).toMatchSnapshot();
    });

    it("matches snapshot for Query fields", () => {
      // Extract Query type definition
      const queryMatch = typeDefs.match(/type\s+Query\s*{([^}]*)}/s);
      
      if (queryMatch) {
        const queryFields = queryMatch[1]
          .split('\n')
          .map(line => line.trim())
          .filter(line => line && !line.startsWith('#'))
          .map(line => {
            // Extract field name (everything before the colon or parenthesis)
            const fieldMatch = line.match(/^(\w+)/);
            return fieldMatch ? fieldMatch[1] : '';
          })
          .filter(Boolean);

        expect(queryFields).toMatchSnapshot();
      }
    });

    it("matches snapshot for Mutation fields", () => {
      // Extract Mutation type definition
      const mutationMatch = typeDefs.match(/type\s+Mutation\s*{([^}]*)}/s);
      
      if (mutationMatch) {
        const mutationFields = mutationMatch[1]
          .split('\n')
          .map(line => line.trim())
          .filter(line => line && !line.startsWith('#'))
          .map(line => {
            // Extract field name (everything before the colon or parenthesis)
            const fieldMatch = line.match(/^(\w+)/);
            return fieldMatch ? fieldMatch[1] : '';
          })
          .filter(Boolean);

        expect(mutationFields).toMatchSnapshot();
      }
    });
  });
});
