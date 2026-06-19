"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "../actions";
import { SignInPage } from "@/components/ui/sign-in";
import type { Testimonial } from "@/components/ui/sign-in";
import { SkeletonAuth } from "@/components/ui/Skeleton";

const testimonials: Testimonial[] = [
  {
    avatarSrc: "https://randomuser.me/api/portraits/women/57.jpg",
    name: "Sarah Chen",
    handle: "@sarahdigital",
    text: "Amazing platform! The task boards keep our whole team aligned effortlessly.",
  },
  {
    avatarSrc: "https://randomuser.me/api/portraits/men/64.jpg",
    name: "Marcus Johnson",
    handle: "@marcustech",
    text: "Clean design, powerful features, and the department tracking is a game-changer.",
  },
  {
    avatarSrc: "https://randomuser.me/api/portraits/men/32.jpg",
    name: "David Martinez",
    handle: "@davidcreates",
    text: "Best task manager we've used. Intuitive, reliable, and genuinely helpful for productivity.",
  },
];

function LoginInner() {
  const params = useSearchParams();
  const error = params.get("error");
  const redirect = params.get("redirect") || "/app";

  return (
    <SignInPage
      title={
        <span className="font-light text-white tracking-tighter">
          Welcome back
        </span>
      }
      description="Sign in to manage your team's tasks and boards."
      heroImageSrc="https://images.unsplash.com/photo-1642615835477-d303d7dc9ee9?w=2160&q=80"
      testimonials={testimonials}
      formAction={signIn}
      hiddenFields={{ redirect }}
      error={error}
      signUpHref="/signup"
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen bg-[#030303] flex items-center justify-center">
          <SkeletonAuth />
        </div>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
