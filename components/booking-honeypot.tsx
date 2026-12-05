import type { Ref } from 'react'

// Real visitors never see or fill this field. Its value is sent with the booking so the server can turn bots away.
export function BookingHoneypot({ ref }: { ref: Ref<HTMLInputElement> }) {
  return <input ref={ref} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
}
