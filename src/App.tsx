import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AuthProvider } from "@/features/auth/AuthContext"
import Layout from "@/components/Layout"
import ProtectedRoute from "@/components/ProtectedRoute"
import Home from "@/pages/Home"
import PatientDetail from "@/pages/PatientDetail"
import AddPatient from "@/pages/AddPatient"
import Login from "@/pages/Login"
import NotFound from "@/pages/NotFound"

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/patients/new" element={<AddPatient />} />
                <Route path="/patients/:id" element={<PatientDetail />} />

                {/* Purano address gulo ekhon home er section e niye jay */}
                <Route path="/analytics" element={<Navigate to="/#analytics" replace />} />
                <Route path="/alerts" element={<Navigate to="/#alerts" replace />} />
                <Route path="/devices" element={<Navigate to="/#devices" replace />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}