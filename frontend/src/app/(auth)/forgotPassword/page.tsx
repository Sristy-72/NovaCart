"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  return (
    <div className="w-full max-w-sm space-y-4 rounded-md border border-border p-6">
      <h1 className="text-center text-2xl font-semibold">Forgot Password</h1>
      <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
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

        <div className="flex justify-center">
          <Button className="bg-amber-300 hover:bg-amber-400" type="submit">
            Send Reset Link
          </Button>
        </div>
      </form>
      <p className="text-center text-sm ">
        Already registered?{" "}
        <Link href="/login" className="text-blue-400">
          Login
        </Link>
      </p>
      <p className="text-center text-sm ">
        Don't have an account yet?{" "}
        <Link href="/register" className="text-blue-400">
          Register
        </Link>
      </p>
    </div>
  );
}
