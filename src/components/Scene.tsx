"use client";

import { useEffect } from "react";

export function Scene() {
  useEffect(() => {
    const scene = document.querySelector(".scene");
    const onVis = () => scene?.classList.toggle("paused", document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div className="scene" aria-hidden="true">
      <i className="sky day if-day" />
      <i className="sky night if-night" />
      <i className="sun if-day" />
      <i className="moon if-night" />
      <i className="isle" />
      <i className="obs" />
      <i className="resident" />
      <i className="clouds" />
    </div>
  );
}
