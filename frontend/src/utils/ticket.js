export function getContractTicketId(id) {
  if (!id || typeof id !== 'string') {
    return null
  }

  const trimmed = id.trim()
  if (!trimmed) {
    return null
  }

  const tail = trimmed.slice(-8)
  const parsed = Number.parseInt(tail, 16)

  if (Number.isNaN(parsed)) {
    return null
  }

  return parsed
}

