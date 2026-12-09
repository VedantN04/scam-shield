import { Link } from 'react-router-dom'
import { Card } from '../layout/ui.jsx'

export default function NotFound() {
  return (
    <Card className="text-center">
      <p className="text-lg font-semibold">Page not found</p>
      <Link to="/" className="mt-3 inline-block font-semibold text-navy-700 underline">Go home</Link>
    </Card>
  )
}
