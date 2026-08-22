export const mockEmployees = [
  { id: 'mock-olivia', full_name: 'Olivia Martin', profile_picture_url: null },
  { id: 'mock-liam', full_name: 'Liam Johnson', profile_picture_url: null },
  { id: 'mock-sophia', full_name: 'Sophia Williams', profile_picture_url: null },
  { id: 'mock-noah', full_name: 'Noah Brown', profile_picture_url: null },
]

export const mockTimeOffTypes = [
  { id: 'mock-annual', name: 'Annual Leave', code: 'AL' },
  { id: 'mock-sick', name: 'Sick Leave', code: 'SL' },
  { id: 'mock-personal', name: 'Personal Leave', code: 'PL' },
]

export const mockTimeOffBalances = mockTimeOffTypes.map((type, index) => ({
  id: `mock-balance-${index + 1}`,
  allocated_days: index === 0 ? 24 : 12,
  used_days: index + 2,
  time_off_type_id: type.id,
  time_off_types: type,
}))

export const mockTimeOffRequests = [
  {
    id: 'mock-request-1',
    start_date: '2026-08-24',
    end_date: '2026-08-25',
    days: 2,
    reason: 'Family appointment',
    attachment_url: null,
    status: 'pending',
    rejection_reason: null,
    created_at: '2026-08-20T09:00:00.000Z',
    time_off_types: mockTimeOffTypes[0],
  },
  {
    id: 'mock-request-2',
    start_date: '2026-07-14',
    end_date: '2026-07-14',
    days: 1,
    reason: 'Personal work',
    attachment_url: null,
    status: 'approved',
    rejection_reason: null,
    created_at: '2026-07-10T09:00:00.000Z',
    time_off_types: mockTimeOffTypes[2],
  },
]
