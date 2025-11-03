export const generateCreativeImages = async (
  base64Image: string,
  mimeType: string,
  userPrompt: string
): Promise<string[]> => {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ base64Image, mimeType, userPrompt }),
  });

  if (!response.ok) {
    let errorData;
    try {
        errorData = await response.json();
    } catch(e) {
        throw new Error(`فشل الطلب. رمز الحالة: ${response.status}`);
    }
    throw new Error(errorData.error || `فشل الطلب. رمز الحالة: ${response.status}`);
  }

  const data = await response.json();
  if (!data.images) {
    throw new Error("لم يتم العثور على صور في الاستجابة.");
  }
  return data.images;
};
