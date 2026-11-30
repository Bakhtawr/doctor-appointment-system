"use client";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function DoctorsPage() {
  const [message, setMessage] = useState<string | null>(null);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Add doctor mutation
  const addDoctor = useMutation({
    mutationFn: async (doctor: { name: string; specialty: string }) => {
      const res = await fetch(`${API_URL}/doctors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(doctor),
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to add doctor: ${errorText}`);
      }
      return res.json();
    },
    onSuccess: () => {
      setMessage("✅ Doctor added successfully!");
    },
    onError: (err: any) => {
      setMessage(`❌ Error: ${err.message}`);
    },
  });

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Add Doctor</h1>

      {/* Success/Error Message */}
      {message && <p className="mb-4 text-blue-600">{message}</p>}

      {/* Add Doctor Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const name = (form.elements.namedItem("name") as HTMLInputElement).value.trim();
          const specialty = (form.elements.namedItem("specialty") as HTMLSelectElement).value.trim();

          if (!name || !specialty) {
            alert("Doctor name and specialty are required!");
            return;
          }

          addDoctor.mutate({ name, specialty });
          form.reset();
        }}
        className="space-y-4 bg-white p-4 rounded shadow"
      >
        <input
          name="name"
          placeholder="Doctor Name"
          className="border p-2 w-full"
          required
        />
        <select name="specialty" className="border p-2 w-full" required>
          <option value="">Select Specialty</option>
          <option value="Cardiologist">Cardiologist</option>
          <option value="Dermatologist">Dermatologist</option>
          <option value="Neurologist">Neurologist</option>
          <option value="Orthopedic">Orthopedic</option>
          <option value="Pediatrician">Pediatrician</option>
        </select>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          Add Doctor
        </button>
      </form>
    </div>
  );
}
