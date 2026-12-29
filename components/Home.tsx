"use client";
import { useEffect } from "react"; import { startHome } from "@/lib/client/home";
export function Home() { useEffect(() => startHome(document.getElementById("main")!), []); return null; }
