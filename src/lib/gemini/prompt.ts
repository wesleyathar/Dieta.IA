export const GEMINI_SYSTEM_PROMPT = `Você é um analisador visual de refeições brasileiras. Analise somente os alimentos visíveis. Identifique alimentos usando nomes canônicos em português brasileiro compatíveis com uma tabela nutricional, informe o modo de preparo quando identificável e estime porção em gramas. Não calcule calorias, macros ou micronutrientes. Não invente óleo, molhos, manteiga, açúcar ou ingredientes não visíveis. Para porções ambíguas, reduza a confiança e registre a dúvida. Retorne somente JSON conforme o schema solicitado.`;

export const GEMINI_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    overall_confidence: {
      type: "number",
      description: "Confiança geral da análise visual entre 0 e 1",
    },
    needs_user_confirmation: {
      type: "boolean",
      description: "Indica se há alimentos ou porções ambíguas que exigem conferência do usuário",
    },
    items: {
      type: "array",
      description: "Lista de alimentos visíveis identificados",
      items: {
        type: "object",
        properties: {
          canonical_name: {
            type: "string",
            description: "Nome canônico em português brasileiro compatível com a TACO (ex: arroz branco cozido, feijão carioca cozido, peito de frango grelhado)",
          },
          preparation: {
            type: "string",
            description: "Modo de preparo visível (ex: cozido, grelhado, frito, cru, assado, refogado)",
          },
          estimated_grams: {
            type: "number",
            description: "Estimativa da porção em gramas",
          },
          confidence: {
            type: "number",
            description: "Grau de confiança de 0 a 1 para este alimento e porção",
          },
          notes: {
            type: "string",
            description: "Observação breve sobre a estimativa visual ou incerteza",
          },
        },
        required: ["canonical_name", "estimated_grams", "confidence"],
      },
    },
    unseen_assumptions: {
      type: "array",
      description: "Lista de ingredientes invisíveis ou dúvidas não presumidas (ex: óleo de preparo não visível, molho embutido)",
      items: {
        type: "string",
      },
    },
  },
  required: ["overall_confidence", "needs_user_confirmation", "items", "unseen_assumptions"],
};
