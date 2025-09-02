export const fetcher = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Fetch failed for: ${url}`);
  }
  return response.json();
};
