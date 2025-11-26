// AI Service - Smart Homemate
// Now using Vercel Serverless Function for secure API key handling

/**
 * Generate recipe recommendation using Gemini AI
 * Calls Vercel Serverless Function instead of direct API call
 * @param {Array} ingredients - List of available ingredients
 * @param {Object} preferences - User preferences (child info, etc.)
 * @returns {Promise<Object>} Generated recipe
 */
export async function generateRecipeRecommendation(ingredients, preferences = {}) {
  console.log('Starting recipe generation...');

  try {
    console.log('Calling serverless function...');

    // Call Vercel Serverless Function
    const response = await fetch('/api/generate-recipe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ingredients,
        preferences
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('API Error:', errorData);
      throw new Error(errorData.error || `서버 오류: ${response.statusText}`);
    }

    const recipe = await response.json();
    console.log('Received recipe:', recipe);

    return recipe;

  } catch (error) {
    console.error('Recipe generation error:', error);

    if (error.message.includes('fetch') || error.name === 'TypeError') {
      throw new Error('네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.');
    }

    throw new Error(`레시피 생성 실패: ${error.message}`);
  }
}
