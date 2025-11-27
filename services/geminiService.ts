
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PredictionResult } from "../types";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    grade: {
      type: Type.STRING,
      description: "관상 등급. 일반적으로 'A', 'S', 'S+' 중 하나를 부여. 극히 드물게 '왕이 될 상' 부여. 반드시 한국어로 작성.",
    },
    archetype: {
      type: Type.STRING,
      description: "인물의 직장인 페르소나를 표현하는 창의적이고 유머러스한 제목 (예: '칼퇴의 요정 연구원', '야근을 지배하는 수석'). 반드시 한국어로 작성.",
    },
    radarChart: {
      type: Type.ARRAY,
      description: "직장인 5대 생존 능력치 (체력, 눈치, 업무력, 멘탈, 운빨). 각 항목당 1(최하)~10(최상) 사이의 정수.",
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: "능력치 이름 (체력, 눈치, 업무력, 멘탈, 운빨 고정)" },
          value: { type: Type.NUMBER, description: "1~10 사이의 점수" }
        }
      }
    },
    features: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "관상학적으로 분석한 얼굴의 구체적인 특징 2-3가지. 반드시 한국어로 작성.",
    },
    workStyle: {
      type: Type.STRING,
      description: "이 사람이 한국 회사에서 일하는 스타일을 묘사한 문단. 반드시 한국어로 작성.",
    },
    careerLuck: {
      type: Type.STRING,
      description: "올해의 직장 운세, 승진이나 성공에 대한 예측. 반드시 한국어로 작성.",
    },
    hiddenPotential: {
      type: Type.STRING,
      description: "숨겨진 재능이나 잠재력. 반드시 한국어로 작성.",
    },
    luckyItem: {
      type: Type.STRING,
      description: "행운을 가져다주는 구체적이고 재미있는 사무용품. 반드시 한국어로 작성.",
    },
    compatibility: {
      type: Type.STRING,
      description: "함께 일하면 좋은 동료 유형. 반드시 한국어로 작성.",
    },
    cautionaryAdvice: {
      type: Type.STRING,
      description: "직장 생활 팩트 폭력 조언. 다소 직설적이고 풍자적이며, 솔직하게 조심해야 할 점을 지적. (예: '오후 3시 믹스커피 줄이세요, 뱃살 나옵니다', '부장님 개그에 영혼 없이 웃다가 걸립니다'). 반드시 한국어로 작성.",
    },
  },
  required: ["grade", "archetype", "radarChart", "features", "workStyle", "careerLuck", "hiddenPotential", "luckyItem", "compatibility", "cautionaryAdvice"],
};

export const analyzeFace = async (
  base64Image: string
): Promise<PredictionResult> => {
  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
    const model = "gemini-2.5-flash";
    
    const prompt = `
      당신은 'FKI 한국경제인협회' 행사장에 있는 위트 있고 용한 AI 관상가입니다.
      제공된 사진 속 인물의 관상을 분석하여 '직장인으로서의 운세'를 봐주세요.
      모든 응답은 반드시 **한국어**로 작성되어야 합니다.
      
      **[절대 금지 사항]**
      - **이직, 퇴사, 전직, 창업, 프리랜서 전향 등 회사 밖으로 나가는 내용은 절대 포함하지 마세요.**
      - FKI 직급 체계(연구원-책임-수석)를 참고하되, 특정 직급에 얽매이기보다는 얼굴에서 느껴지는 직급의 기운과 연차를 자유롭게 추정하여 해석하세요.
      
      **[등급 부여 로직 (AI 자율 판단)]**
      - **grade**: 인물의 포스와 관상을 보고 등급을 매기세요.
      - 기본적으로 훌륭한 인재에게는 **'S'** 또는 **'S+'** 등급을 부여하세요.
      - **'왕이 될 상'**은 인위적인 제한 없이, **당신이 보기에 관상학적으로 압도적인 리더십, 카리스마, 혹은 범상치 않은 아우라가 느껴질 때** 부여하세요.
      
      **[지침]**
      1. **한국의 기업 문화**와 **직장인의 애환 및 특징**을 적극 반영하여 공감대를 형성하세요.
      2. 얼굴의 구체적인 특징을 근거로 제시하며 "그럴싸한" 해석을 내놓으세요.
      3. 5대 능력치(체력, 눈치, 업무력, 멘탈, 운빨) 점수를 관상에 기반하여 1~10점 사이로 재미있게 매기세요.
      4. 톤앤매너: 
         - 기본적으로 칭찬과 긍정적인 포텐셜을 강조하지만, 
         - **'cautionaryAdvice'** 항목만큼은 **친구에게 말하듯 솔직하고, 약간은 매운맛으로 팩트 폭력**을 날려주세요. 웃음을 유발해야 합니다.
    `;

    const result = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.85, 
      }
    });

    const responseText = result.text;
    if (!responseText) {
      throw new Error("AI did not return a response.");
    }

    const prediction: PredictionResult = JSON.parse(responseText);
    return prediction;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("관상을 보는데 실패했습니다. 구름이 끼었나봅니다.");
  }
};
