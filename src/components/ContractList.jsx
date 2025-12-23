import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, Edit, Trash2, Calendar, Building, FileText, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog.jsx'

const ContractList = ({ contracts, loading, onUpdate, onDelete, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('renewal_date')

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDaysUntilRenewal = (dateString) => {
    const renewalDate = new Date(dateString)
    const today = new Date()
    const diffTime = renewalDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getStatusBadge = (contract) => {
    const days = getDaysUntilRenewal(contract.renewal_date)
    
    if (days < 0) {
      return <Badge variant="destructive">Overdue</Badge>
    } else if (days <= 7) {
      return <Badge variant="destructive">Due Soon</Badge>
    } else if (days <= 30) {
      return <Badge variant="warning">Upcoming</Badge>
    } else {
      return <Badge variant="default">Active</Badge>
    }
  }

  const filteredAndSortedContracts = useMemo(() => {
    let filtered = contracts.filter(contract => {
      const matchesSearch = 
        contract.contract_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contract.notes && contract.notes.toLowerCase().includes(searchTerm.toLowerCase()))

      if (!matchesSearch) return false

      const days = getDaysUntilRenewal(contract.renewal_date)
      
      switch (filterStatus) {
        case 'overdue':
          return days < 0
        case 'due_soon':
          return days >= 0 && days <= 7
        case 'upcoming':
          return days > 7 && days <= 30
        case 'active':
          return days > 30
        default:
          return true
      }
    })

    // Sort contracts
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'renewal_date':
          return new Date(a.renewal_date) - new Date(b.renewal_date)
        case 'company_name':
          return a.company_name.localeCompare(b.company_name)
        case 'contract_name':
          return a.contract_name.localeCompare(b.contract_name)
        case 'created_at':
          return new Date(b.created_at) - new Date(a.created_at)
        default:
          return 0
      }
    })

    return filtered
  }, [contracts, searchTerm, filterStatus, sortBy])

  const handleDelete = async (contractId) => {
    try {
      const response = await fetch(`/api/contracts/${contractId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        onDelete(contractId)
      } else {
        console.error('Failed to delete contract')
      }
    } catch (error) {
      console.error('Error deleting contract:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All Contracts</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Manage your {contracts.length} contracts
          </p>
        </div>
        <Link to="/contracts/new">
          <Button className="flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Contract</span>
          </Button>
        </Link>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search contracts, companies, or notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Contracts</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="due_soon">Due Soon (7 days)</SelectItem>
                <SelectItem value="upcoming">Upcoming (30 days)</SelectItem>
                <SelectItem value="active">Active</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="renewal_date">Renewal Date</SelectItem>
                <SelectItem value="company_name">Company Name</SelectItem>
                <SelectItem value="contract_name">Contract Name</SelectItem>
                <SelectItem value="created_at">Date Created</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contracts Grid */}
      {filteredAndSortedContracts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No contracts found
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Get started by adding your first contract'
              }
            </p>
            {!searchTerm && filterStatus === 'all' && (
              <Link to="/contracts/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Contract
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredAndSortedContracts.map((contract, index) => (
              <motion.div
                key={contract.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow duration-200">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg line-clamp-2">
                          {contract.contract_name}
                        </CardTitle>
                        <CardDescription className="flex items-center mt-1">
                          <Building className="w-4 h-4 mr-1" />
                          {contract.company_name}
                        </CardDescription>
                      </div>
                      {getStatusBadge(contract)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>Renewal: {formatDate(contract.renewal_date)}</span>
                      </div>
                      <div className="text-gray-500">
                        {getDaysUntilRenewal(contract.renewal_date) >= 0 
                          ? `${getDaysUntilRenewal(contract.renewal_date)} days remaining`
                          : `${Math.abs(getDaysUntilRenewal(contract.renewal_date))} days overdue`
                        }
                      </div>
                    </div>
                    
                    {contract.notes && (
                      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                        {contract.notes}
                      </p>
                    )}

                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center space-x-1">
                        {contract.notification_enabled && (
                          <Badge variant="outline" className="text-xs">
                            Notifications On
                          </Badge>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Link to={`/contracts/edit/${contract.id}`}>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Contract</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{contract.contract_name}"? 
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDelete(contract.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  )
}

export default ContractList

