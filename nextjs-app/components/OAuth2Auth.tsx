"use client";

import { useState } from "react";
import { useToast } from "@/hooks/useToast";
import { useJwt } from "@/hooks/useJwt";

export function OAuth2Auth() {
  const [clientId, setClientId] = useState<string>("");
  const [clientSecret, setClientSecret] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const { addToast } = useToast();
  const { setAccessToken } = useJwt();

  const handleSubmit = () => {
    if (clientId && clientSecret) {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("grant_type", "client_credentials");
      formData.append("client_id", clientId);
      formData.append("client_secret", clientSecret);

      fetch("/api/token", {
        method: "POST",
        body: formData,
      })
        .then((response) => {
          if (response.ok) {
            return response.json();
          } else {
            setAccessToken("");
            throw new Error("OAuth2 client_credentials Authentication failed");
          }
      })
        .then((data: { access_token?: string, token_type?: string, expires_in?: number }) => {
          console.log("Authentication successful", data);
          setAccessToken(data.access_token ?? "");
          addToast("OAuth2 Login successful (expires in " + data.expires_in + " seconds)");
        })
        .catch((error) => {
          console.error("Error:", error);
          addToast(error.message);
        })
        .finally(() => { setSubmitting(false); });
    }
  };

  return (
    <form className="flex gap-4 items-center flex-col border border-gray-300 p-4 rounded sm:flex-row">
      <h2 className="text-2xl">OAuth2 <code>client_credentials</code> Auth</h2>
      <label className="block font-mono font-bold mb-1">
        Client ID:
        <input
          type="text"
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className="w-48 p-2 border border-gray-300 rounded mb-2 sm:mb-0 sm:mr-2"
        />
      </label>
      <label className="block font-mono font-bold mb-1">
        Client Secret:
        <input
          type="password"
          value={clientSecret}
          onChange={(e) => setClientSecret(e.target.value)}
          className="w-48 p-2 border border-gray-300 rounded mb-2 sm:mb-0 sm:mr-2"
        />
      </label>
      <button
        type="submit"
        onClick={handleSubmit}
        disabled={submitting || !clientId || !clientSecret}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        Submit
      </button>
    </form>
  );
}
