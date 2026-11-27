export interface User {
  name: string
  email: string
  role: "doctor"
}

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms))

// Later: POST /api/auth/login/ to Django and receive a JWT token
export async function login(email: string, password: string): Promise<User> {
  await delay()
  if (email.trim().toLowerCase() === "doctor@smarthealth.com" && password === "doctor123") {
    return { name: "Dr. Rahman", email: email.trim(), role: "doctor" }
  }
  throw new Error("Incorrect email or password")
}