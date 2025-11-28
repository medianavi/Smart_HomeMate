// Vercel Serverless Function for Gemini Vision API
// Analyzes refrigerator photos to extract ingredient list

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Get API key from environment variable
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  try {
    const { imageData } = req.body;

    if (!imageData) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    // Remove data URL prefix if present
    const base64Image = imageData.replace(/^data:image\/(png|jpg|jpeg);base64,/, '');

    // Build prompt
    const prompt = `당신은 냉장고 식재료 관리 전문가입니다. 이 냉장고 사진을 분석하여 보이는 모든 식재료를 추출해주세요.

[분석 규칙]
1. 명확하게 보이는 식재료만 추출하세요
2. 각 식재료의 대략적인 수량을 추정하세요
3. 한국 가정에서 일반적으로 사용하는 식재료 이름으로 표기하세요
4. 신선 식품의 경우 대략적인 신선도를 판단하세요 (신선, 보통, 주의)

[응답 형식]
다음 JSON 형식으로만 응답해주세요. 마크다운 코드 블록 없이 순수 JSON만 보내주세요.
{
  "ingredients": [
    {
      "name": "식재료명",
      "quantity": 수량(숫자),
      "unit": "개|g|ml|팩|묶음|등",
      "category": "vegetable|fruit|meat|seafood|dairy|grain|sauce|other",
      "storage": "fridge|freezer|roomTemp",
      "estimatedExpiry": 예상유통기한(일수, 숫자),
      "confidence": "high|medium|low"
    }
  ],
  "summary": "간단한 분석 요약 (1-2문장)"
}`;

    // Call Gemini Vision API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                },
                {
                  inline_data: {
                    mime_type: "image/jpeg",
                    data: base64Image
                  }
                }
              ]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Gemini Vision API Error:', errorData);
      return res.status(response.status).json({
        error: `Gemini Vision API error: ${errorData.error?.message || response.statusText}`
      });
    }

    const data = await response.json();

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      return res.status(500).json({ error: 'Invalid response from Gemini Vision API' });
    }

    const text = data.candidates[0].content.parts[0].text;

    // Clean up markdown if present
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      const parsed = JSON.parse(jsonStr);
      return res.status(200).json(parsed);
    } catch (e) {
      console.error('JSON Parse Error:', e);
      console.error('JSON String:', jsonStr);
      return res.status(500).json({ error: 'Failed to parse AI response' });
    }

  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
