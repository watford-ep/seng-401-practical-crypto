"use client";

import { useState } from "react";
import { useJwt } from "@/hooks/useJwt";
import { useToast } from "@/hooks/useToast";

export function JwtAuth() {
  const [submitting, setSubmitting] = useState<boolean>(false);
  const { accessToken } = useJwt();
  const { addToast } = useToast();

  const handleSubmit = () => {
    if (accessToken) {
      setSubmitting(true);
      fetch("/api/jwt-auth", {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: "Bearer " + accessToken,
        },
      })
        .then((response) => {
          if (response.ok) {
            return response.json();
          } else {
            throw new Error("JWT Authentication failed");
          }
        })
        .then((data: { message?: string }) => {
          console.log("Authentication successful", data);
          addToast(data?.message ?? "JWT Login successful");
        })
        .catch((error) => {
          console.error("Error:", error);
          addToast(error.message);
        })
        .finally(() => {
          setSubmitting(false);
        });
    }
  };

  return (
    <form className="flex gap-4 items-center flex-col border border-gray-300 p-4 rounded sm:flex-row">
      <h2 className="text-2xl">JWT Auth</h2>
      <label className="block font-mono font-bold mb-1">
        Access Token:
        <input
          type="text"
          value={accessToken}
          readOnly
          className="w-48 p-2 border border-gray-300 rounded mb-2 sm:mb-0 sm:mr-2"
        />
      </label>
      <button
        type="submit"
        onClick={handleSubmit}
        disabled={submitting || accessToken?.length < 1}
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        Submit
      </button>
    </form>
  );
}
