'use client'

import { useState } from 'react'
import { approveTimeOffRequest } from '../actions'

type Props = {
    requestId: string
}

export default function TimeOffActions({
    requestId,
}: Props) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    async function handleApprove() {
        const confirmed = window.confirm(
            'Are you sure you want to approve this time off request?'
        )

        if (!confirmed) {
            return
        }

        setLoading(true)
        setError('')

        try {
            const result =
                await approveTimeOffRequest(requestId)

            if (result?.error) {
                setError(result.error)
                return
            }
        } catch (error) {
            console.error(
                'Approve request error:',
                error
            )

            setError(
                'Something went wrong while approving the request.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col gap-2">

            <div className="flex gap-2">

                <button
                    type="button"
                    onClick={handleApprove}
                    disabled={loading}
                    className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading
                        ? 'Approving...'
                        : 'Approve'}
                </button>

                <button
                    type="button"
                    disabled={loading}
                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Reject
                </button>

            </div>

            {error && (
                <p className="max-w-[220px] text-xs leading-5 text-red-600">
                    {error}
                </p>
            )}

        </div>
    )
}