"use client";

import { useState } from "react";
import { useToast } from "@/hooks/useToast";
import { calculateRequestSignature, randomNonce } from "@/utils";

export function ApiSignatureAuth() {
  const [apiKey, setApiKey] = useState<string>("");
  const [apiKeySecret, setApiKeySecret] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const { addToast } = useToast();

  const handleSubmit = () => {
    if (apiKey && apiKeySecret) {
      setSubmitting(true);

      const nonce = randomNonce(16);

      const apiKeySignature = calculateRequestSignature(
        "GET",
        `${window.location.protocol}//${window.location.host}/api/api-signature`,
        "",
        nonce,
        apiKey,
        apiKeySecret
      );

      fetch("/api/api-signature", {
        method: "GET",
        headers: {
          Accept: "application/json",
          "x-api-key-id": apiKey,
          "x-api-key-nonce": nonce,
          "x-api-key-signature": apiKeySignature,
        },
      })
        .then((response) => {
          if (response.ok) {
            return response.json();
          } else {
            throw new Error("API Key and Signature Authentication failed");
          }
        })
        .then((data: { message?: string }) => {
          console.log("Authentication successful", data);
          addToast(data?.message ?? "Login successful");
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
      <h2 className="text-2xl">API Key and Signature Auth</h2>
      <label className="block font-mono font-bold mb-1">
        API Key:
        <input
          type="text"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="w-48 p-2 border border-gray-300 rounded mb-2 sm:mb-0 sm:mr-2"
        />
      </label>
      <label className="block font-mono font-bold mb-1">
        API Key Secret:
        <input
          type="password"
          value={apiKeySecret}
          onChange={(e) => setApiKeySecret(e.target.value)}
          className="w-48 p-2 border border-gray-300 rounded mb-2 sm:mb-0 sm:mr-2"
        />
      </label>
      <button
        type="submit"
        onClick={handleSubmit}
        disabled={submitting || !apiKey || !apiKeySecret}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        Submit
      </button>
    </form>
  );
}
