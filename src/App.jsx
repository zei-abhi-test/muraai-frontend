import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Calendar, FileText, Home, Plus, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import Dashboard from './components/Dashboard.jsx'
import ContractList from './components/ContractList.jsx'
import ContractForm from './components/ContractForm.jsx'
import Navigation from './components/Navigation.jsx'
import './App.css'

function App() {
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentUser] = useState({ id: 1, username: 'admin', email: 'admin@muraai.com' })

  // Fetch contracts from API
  const fetchContracts = async () => {
    try {
      const response = await fetch('/api/contracts?user_id=' + currentUser.id)
      if (response.ok) {
        const data = await response.json()
        setContracts(data)
      }
    } catch (error) {
      console.error('Error fetching contracts:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchContracts()
  }, [])

  const addContract = (newContract) => {
    setContracts(prev => [...prev, newContract])
  }

  const updateContract = (updatedContract) => {
    setContracts(prev => prev.map(contract => 
      contract.id === updatedContract.id ? updatedContract : contract
    ))
  }

  const deleteContract = (contractId) => {
    setContracts(prev => prev.filter(contract => contract.id !== contractId))
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <Navigation />
        
        <main className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                  Muraai Contract Manager
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  Stay on top of your contract renewals with smart notifications
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Badge variant="outline" className="text-sm">
                  <Bell className="w-4 h-4 mr-1" />
                  {contracts.filter(c => {
                    const renewalDate = new Date(c.renewal_date)
                    const today = new Date()
                    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
                    return renewalDate >= today && renewalDate <= thirtyDaysFromNow
                  }).length} upcoming
                </Badge>
              </div>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route 
                path="/dashboard" 
                element={
                  <Dashboard 
                    contracts={contracts} 
                    loading={loading}
                    onRefresh={fetchContracts}
                  />
                } 
              />
              <Route 
                path="/contracts" 
                element={
                  <ContractList 
                    contracts={contracts}
                    loading={loading}
                    onUpdate={updateContract}
                    onDelete={deleteContract}
                    onRefresh={fetchContracts}
                  />
                } 
              />
              <Route 
                path="/contracts/new" 
                element={
                  <ContractForm 
                    currentUser={currentUser}
                    onSubmit={addContract}
                  />
                } 
              />
              <Route 
                path="/contracts/edit/:id" 
                element={
                  <ContractForm 
                    currentUser={currentUser}
                    contracts={contracts}
                    onSubmit={updateContract}
                    isEdit={true}
                  />
                } 
              />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  )
}

export default App

