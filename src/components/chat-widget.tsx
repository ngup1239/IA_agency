"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, CalendarCheck, MessageCircle, MessageSquareText, RotateCcw, Send, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string; sources?: { title: string; url: string }[] };

const storageKey = "enqodex-chat-v1";
const starters = ["What does Enqodex do?", "Which AI solutions suit a small business?", "What can I try in the demo center?", "How do I request a consultation?"];
const pathPattern = /(\/(?:services|industries|insights)\/[a-z0-9-]+|\/(?:services|industries|consultation|contact|demos|faq|about|ai-solutions|business-automation|digital-solutions|technology|how-it-works|portfolio|insights|delhi-ncr))(?![a-z0-9/-])/g;

function MessageText({ text }: { text: string }) {
    const parts = text.split(pathPattern);
    return <>{parts.map((part, index) => index % 2 === 1 ? <Link key={index}</>
