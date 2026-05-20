import React from "react";

export default function SearchBar({ setSearch }) {
  return (
    <input
      type="text"
      placeholder="Search country..."
      onChange={(e) => setSearch(e.target.value)}
    />
  );
}