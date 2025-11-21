import { describe, expect, it } from "vitest";
import { typeDefs } from "../src/schema";

describe("GraphQL Schema", () => {
  describe("Snapshot Tests", () => {
    it("matches snapshot for complete schema definition", () => {
      expect(typeDefs).toMatchSnapshot();
    });

    it("matches snapshot for type definitions structure", () => {
      // Extract all type definitions
      const typePattern = /type\s+(\w+)\s*{/g;
      const types: string[] = [];
      let match: RegExpExecArray | null;
      
      while ((match = typePattern.exec(typeDefs)) !== null) {
        types.push(match[1]);
      }

      expect(types).toMatchSnapshot();
    });

    it("matches snapshot for input definitions structure", () => {
      // Extract all input definitions
      const inputPattern = /input\s+(\w+)\s*{/g;
      const inputs: string[] = [];
      let match: RegExpExecArray | null;
      
      while ((match = inputPattern.exec(typeDefs)) !== null) {
        inputs.push(match[1]);
      }

      expect(inputs).toMatchSnapshot();
    });

    it("matches snapshot for enum definitions structure", () => {
      // Extract all enum definitions
      const enumPattern = /enum\s+(\w+)\s*{/g;
      const enums: string[] = [];
      let match: RegExpExecArray | null;
      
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

  describe("Schema Validation", () => {
    it("defines all required types", () => {
      const requiredTypes = ["Song", "Playlist", "SongsConnection", "FilterOption", "SongFilterOptions"];
      const typePattern = /type\s+(\w+)\s*{/g;
      const definedTypes: string[] = [];
      let match: RegExpExecArray | null;
      
      while ((match = typePattern.exec(typeDefs)) !== null) {
        definedTypes.push(match[1]);
      }

      requiredTypes.forEach(type => {
        expect(definedTypes).toContain(type);
      });
    });

    it("defines all required input types", () => {
      const requiredInputs = ["FilterInput", "SortInput", "CreatePlaylistInput"];
      const inputPattern = /input\s+(\w+)\s*{/g;
      const definedInputs: string[] = [];
      let match: RegExpExecArray | null;
      
      while ((match = inputPattern.exec(typeDefs)) !== null) {
        definedInputs.push(match[1]);
      }

      requiredInputs.forEach(input => {
        expect(definedInputs).toContain(input);
      });
    });

    it("defines all required enums", () => {
      const requiredEnums = ["SortField", "SortOrder", "SongSortMode"];
      const enumPattern = /enum\s+(\w+)\s*{/g;
      const definedEnums: string[] = [];
      let match: RegExpExecArray | null;
      
      while ((match = enumPattern.exec(typeDefs)) !== null) {
        definedEnums.push(match[1]);
      }

      requiredEnums.forEach(enumType => {
        expect(definedEnums).toContain(enumType);
      });
    });

    it("includes songFacets query with all required parameters", () => {
      expect(typeDefs).toContain("songFacets");
      expect(typeDefs).toContain("artistNameSearch");
      expect(typeDefs).toMatch(/songFacets\s*\([^)]*type:\s*String!/);
      expect(typeDefs).toMatch(/songFacets\s*\([^)]*artistNameSearch:\s*String/);
    });

    it("defines Song type with all required fields", () => {
      const songTypeMatch = typeDefs.match(/type\s+Song\s*{([^}]*)}/s);
      expect(songTypeMatch).not.toBeNull();
      
      if (songTypeMatch) {
        const songFields = songTypeMatch[1];
        const requiredFields = ["id", "title", "artist", "album", "duration", "genre", "cover"];
        
        requiredFields.forEach(field => {
          expect(songFields).toMatch(new RegExp(`\\b${field}\\s*:`));
        });
      }
    });

    it("defines FilterInput with all filter options", () => {
      const filterInputMatch = typeDefs.match(/input\s+FilterInput\s*{([^}]*)}/s);
      expect(filterInputMatch).not.toBeNull();
      
      if (filterInputMatch) {
        const filterFields = filterInputMatch[1];
        const requiredFields = ["search", "genre", "artist", "genres", "artists"];
        
        requiredFields.forEach(field => {
          expect(filterFields).toMatch(new RegExp(`\\b${field}\\s*:`));
        });
      }
    });

    it("defines SongsConnection with filters field", () => {
      expect(typeDefs).toContain("type SongsConnection");
      expect(typeDefs).toMatch(/SongsConnection\s*{[\s\S]*filters:\s*SongFilterOptions!/);
    });

    it("defines SongFilterOptions with artists and genres", () => {
      const filterOptionsMatch = typeDefs.match(/type\s+SongFilterOptions\s*{([^}]*)}/s);
      expect(filterOptionsMatch).not.toBeNull();
      
      if (filterOptionsMatch) {
        const fields = filterOptionsMatch[1];
        expect(fields).toContain("artists");
        expect(fields).toContain("genres");
      }
    });
  });
});
