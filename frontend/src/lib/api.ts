
import { createClient } from "@/lib/supabase/client";

const API_BASE_URL = "http://127.0.0.1:8000";

// Check whether the backend is running
export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

// Protected API: Automatically attach the Supabase access token
export async function authenticatedFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    throw new Error("Please log in to continue.");
  }

  const headers = new Headers(options.headers);

  headers.set(
    "Authorization",
    `Bearer ${data.session.access_token}`
  );

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const errorBody = await response.text();

    console.error("Backend 401 Error:", errorBody);

    throw new Error(
      `Authentication failed (401): ${errorBody || "No error details returned"}`
    );
  }

  return response;
}
