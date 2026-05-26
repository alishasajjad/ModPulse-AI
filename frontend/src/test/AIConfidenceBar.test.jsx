import { render, screen } from '@testing-library/react'
import { AIConfidenceBar } from '@/components/ui/AIConfidenceBar'

describe('AIConfidenceBar', () => {
  it('renders label and percentage', () => {
    render(<AIConfidenceBar value={0.87} label="Toxicity" />)
    expect(screen.getByText('Toxicity')).toBeInTheDocument()
    expect(screen.getByText('87%')).toBeInTheDocument()
  })
})
