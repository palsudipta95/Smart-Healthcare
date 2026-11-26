import { BrowserRouter, Routes, Route } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import Layout from "@/components/Layout"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import Dashboard from "@/pages/Dashboard"
import PatientDetail from "@/pages/PatientDetail"
import Alerts from "@/pages/Alerts"
import Analytics from "@/pages/Analytics"
import Devices from "@/pages/Devices"

const queryClient = new QueryClient()

const Page = ({ title }: { title: string }) => (
  <section className="bg-white py-[60px]">
    <Container>
      <SectionTitle title={title} subtitle="Coming soon" />
    </Container>
  </section>
)

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients/:id" element={<PatientDetail />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/devices" element={<Devices />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}