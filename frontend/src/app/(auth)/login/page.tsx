"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const roles = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm space-y-4 rounded-md border border-border p-6">
      <h1 className="text-center text-2xl font-semibold">Login</h1>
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
        <Field>
          <FieldLabel htmlFor="role">Role</FieldLabel>
          <Select name="role" defaultValue="user" items={roles}>
            <SelectTrigger
              id="role"
              className="min-h-10 w-full cursor-pointer  bg-white text-slate-900  dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              align="start"
              sideOffset={6}
              className="border border-slate-300 bg-white p-1 text-slate-900 shadow-lg ring-0 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            >
              {roles.map((role) => (
                <SelectItem
                  key={role.value}
                  value={role.value}
                  className="min-h-10 cursor-pointer pl-3 data-selected:font-semibold data-highlighted:bg-slate-100 focus:bg-slate-100 focus:text-slate-900 dark:data-highlighted:bg-slate-700 dark:focus:bg-slate-700 dark:focus:text-white"
                >
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Admin access is assigned separately.
          </p>
        </Field>
        <div className="flex justify-center">
          <Button className="bg-amber-300 hover:bg-amber-400" type="submit">
            Login
          </Button>
        </div>
      </form>
      <p className="text-center text-sm">
        Not registered?{" "}
        <Link href="/register" className=" text-blue-400">
          Register
        </Link>
      </p>
      <p className="text-center text-sm text-blue-400">
        <Link href="/forgotPassword">Forgot password?</Link>
      </p>
    </div>
  );
}
