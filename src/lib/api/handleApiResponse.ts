export async function handleApiResponse<T>(res: Response): Promise<T> {
  const body = await res.json();

  if (!res.ok) {
    throw {
      status: res.status,
      error: body?.error || "Request failed",
    };
  }

  return body;
}
