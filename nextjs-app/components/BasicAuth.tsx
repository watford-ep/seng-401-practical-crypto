"use client";

import { useState } from "react";
import { useToast } from "@/hooks/useToast";

export function BasicAuth() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const { addToast } = useToast();

  const handleSubmit = () => {
    if (username && password) {
      setSubmitting(true);
      fetch("/api/basic-auth", {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: "Basic " + btoa(username + ":" + password),
        },
      })
        .then((response) => {
          if (response.ok) {
            return response.json();
          } else {
            throw new Error("Basic Authentication failed");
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
      <h2 className="text-2xl">Basic Auth</h2>
      <label className="block font-mono font-bold mb-1">
        User:
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-48 p-2 border border-gray-300 rounded mb-2 sm:mb-0 sm:mr-2"
        />
      </label>
      <label className="block font-mono font-bold mb-1">
        Password:
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-48 p-2 border border-gray-300 rounded mb-2 sm:mb-0 sm:mr-2"
        />
      </label>
      <button
        type="submit"
        onClick={handleSubmit}
        disabled={submitting || !username || !password}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        Submit
      </button>
    </form>
  );
}
