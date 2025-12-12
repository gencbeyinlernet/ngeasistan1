import { GoogleGenAI, Type } from "@google/genai";
import { MindMapData } from "../types";
import { NODE_COLORS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMindMapStructure = async (topic: string): Promise<MindMapData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a detailed, hierarchical call center flow or mind map structure for the topic: "${topic}". 
      The output must be a recursive JSON object. 
      The root node should be the main topic. 
      Limit depth to 3 levels. 
      Keep node names concise (1-5 words).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            children: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  children: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        children: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              id: { type: Type.STRING },
                              name: { type: Type.STRING }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as MindMapData;
      // Process data to ensure IDs and add colors
      return processAiData(data);
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

const processAiData = (node: MindMapData, depth = 0): MindMapData => {
  // Assign a color based on depth or random from palette if not present
  // Here we pick a random color for top levels, and maybe lighter shades or same for children?
  // Let's just pick random nice colors for variety.
  
  const randomColor = NODE_COLORS[Math.floor(Math.random() * NODE_COLORS.length)];
  
  return {
    ...node,
    id: crypto.randomUUID(),
    color: randomColor,
    children: node.children?.map(child => processAiData(child, depth + 1))
  };
};
