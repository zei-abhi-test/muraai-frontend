import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Save, ArrowLeft, Calendar, Building, FileText, Mail, Smartphone } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Switch } from '@/components/ui/switch.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'

const ContractForm = ({ currentUser, contracts, onSubmit, isEdit = false }) => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    company_name: '',
    contract_name: '',
    start_date: '',
    end_date: '',
    renewal_date: '',
    notification_enabled: true,
    notification_email: currentUser?.email || '',
    notification_mobile: false,
    notes: '',
    user_id: currentUser?.id || 1
  })

  useEffect(() => {
    if (isEdit && id && contracts) {
      const contract = contracts.find(c => c.id === parseInt(id))
      if (contract) {
        setFormData({
          ...contract,
          start_date: contract.start_date ? contract.start_date.split('T')[0] : '',
          end_date: contract.end_date ? contract.end_date.split('T')[0] : '',
          renewal_date: contract.renewal_date ? contract.renewal_date.split('T')[0] : '',
        })
      }
    }
  }, [isEdit, id, contracts])

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSwitchChange = (name, checked) => {
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }))
  }

  const validateForm = () => {
    const required = ['company_name', 'contract_name', 'start_date', 'end_date', 'renewal_date']
    const missing = required.filter(field => !formData[field])
    
    if (missing.length > 0) {
      setError(`Please fill in all required fields: ${missing.join(', ')}`)
      return false
    }

    const startDate = new Date(formData.start_date)
    const endDate = new Date(formData.end_date)
    const renewalDate = new Date(formData.renewal_date)

    if (startDate >= endDate) {
      setError('End date must be after start date')
      return false
    }

    if (renewalDate <= endDate) {
      setError('Renewal date should typically be after the end date')
      return false
    }

    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const url = isEdit ? `/api/contracts/${id}` : '/api/contracts'
      const method = isEdit ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const result = await response.json()
        onSubmit(result)
        setSuccess(isEdit ? 'Contract updated successfully!' : 'Contract created successfully!')
        
        setTimeout(() => {
          navigate('/contracts')
        }, 1500)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to save contract')
      }
    } catch (error) {
      setError('Network error. Please try again.')
      console.error('Error saving contract:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto"
    >
      <div className="mb-6">
        <Button 
          variant="outline" 
          onClick={() => navigate('/contracts')}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Contracts
        </Button>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          {isEdit ? 'Edit Contract' : 'Add New Contract'}
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          {isEdit ? 'Update contract details and renewal information' : 'Create a new contract with renewal reminders'}
        </p>
      </div>

      {error && (
        <Alert className="mb-6 border-red-200 bg-red-50 dark:bg-red-900/20">
          <AlertDescription className="text-red-700 dark:text-red-400">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="mb-6 border-green-200 bg-green-50 dark:bg-green-900/20">
          <AlertDescription className="text-green-700 dark:text-green-400">
            {success}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Contract Information
            </CardTitle>
            <CardDescription>
              Basic details about the contract
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company_name">Company Name *</Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="company_name"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleInputChange}
                    placeholder="Enter company name"
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contract_name">Contract Name *</Label>
                <Input
                  id="contract_name"
                  name="contract_name"
                  value={formData.contract_name}
                  onChange={handleInputChange}
                  placeholder="Enter contract name"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Additional notes about this contract..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Dates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Contract Dates
            </CardTitle>
            <CardDescription>
              Important dates for this contract
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date *</Label>
                <Input
                  id="start_date"
                  name="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date *</Label>
                <Input
                  id="end_date"
                  name="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="renewal_date">Renewal Date *</Label>
                <Input
                  id="renewal_date"
                  name="renewal_date"
                  type="date"
                  value={formData.renewal_date}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mail className="w-5 h-5 mr-2" />
              Notification Settings
            </CardTitle>
            <CardDescription>
              Configure how you want to be reminded about renewals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Notifications</Label>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Receive reminders before renewal dates
                </p>
              </div>
              <Switch
                checked={formData.notification_enabled}
                onCheckedChange={(checked) => handleSwitchChange('notification_enabled', checked)}
              />
            </div>

            {formData.notification_enabled && (
              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="notification_email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="notification_email"
                      name="notification_email"
                      type="email"
                      value={formData.notification_email}
                      onChange={handleInputChange}
                      placeholder="Enter email for notifications"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="flex items-center">
                      <Smartphone className="w-4 h-4 mr-2" />
                      Mobile Push Notifications
                    </Label>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Receive push notifications on your mobile device
                    </p>
                  </div>
                  <Switch
                    checked={formData.notification_mobile}
                    onCheckedChange={(checked) => handleSwitchChange('notification_mobile', checked)}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate('/contracts')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </div>
            ) : (
              <div className="flex items-center">
                <Save className="w-4 h-4 mr-2" />
                {isEdit ? 'Update Contract' : 'Create Contract'}
              </div>
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  )
}

export default ContractForm

