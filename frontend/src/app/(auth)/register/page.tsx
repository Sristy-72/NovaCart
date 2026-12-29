"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  return (
    <div className="w-full max-w-sm space-y-4 rounded-md border border-border p-6">
      <h1 className="text-center text-2xl font-semibold">Register</h1>
      <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Enter your name"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Enter your password"
            required
          />
        </Field>

        <div className="flex justify-center">
          <Button className="bg-amber-300 hover:bg-amber-400" type="submit">
            Register
          </Button>
        </div>
      </form>
      <p className="text-center text-sm">
        Already registered?{" "}
        <Link href="/login" className="underline underline-offset-4">
          Login
        </Link>
      </p>
    </div>
  );
}
