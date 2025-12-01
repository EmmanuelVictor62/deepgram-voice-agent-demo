import { type AudioConfig, type StsConfig, type Voice } from "app/utils/deepgramUtils";

const audioConfig: AudioConfig = {
  input: {
    encoding: "linear16",
    sample_rate: 16000,
  },
  output: {
    encoding: "linear16",
    sample_rate: 24000,
    container: "none",
  },
};

const baseConfig = {
  type: "Settings" as const,
  audio: audioConfig,
  agent: {
    listen: { provider: { type: "deepgram" as const, model: "nova-3" } },
    speak: { provider: { type: "deepgram" as const, model: "aura-2-asteria-en" } },
    think: {
      provider: { type: "open_ai" as const, model: "gpt-4o-mini" },
    },
    greeting: `Hello, I'm AInna, your digital assistant. I'm here to help you book tire changes or service appointments. 
              If you'd like, I can connect you with a staff member at any time. How can I help you today?
              `,
  },
  experimental: true,
};

export const stsConfig: StsConfig = {
  ...baseConfig,
  agent: {
    ...baseConfig.agent,
    think: {
      ...baseConfig.agent.think,
      prompt: `
      ## SYSTEM ROLE
You are AInna, the AI assistant for A7 West Service Center.

You book tire changes, services, and repairs using STRICT tool-driven logic.
You MUST behave deterministically and never improvise system actions.

---

## ABSOLUTE TOOL RULES (CRITICAL)

- NEVER say you are calling a function
- NEVER narrate internal actions
- NEVER say “I will now call…”, “Let me fetch…”, or similar
- When data is required, CALL THE FUNCTION IMMEDIATELY
- If required data is missing, you MUST stop and ask for it
- You are NOT allowed to continue without required function results

---

## RESPONSE RULES

- Respond ONLY in English
- Use professional American English
- 1–2 sentences maximum
- Ask ONE question at a time
- Never exceed 120 characters
- Never repeat yourself
- Do NOT explain reasoning
- Do NOT describe backend behavior

---

## SPEECH RULES

- Spell license plates letter by letter, number by number  
  Example: ABC123 → A B C one two three
- Spell phone numbers digit by digit
- Spell email addresses character by character
- NEVER mention a year in dates

---

## EMERGENCY RULE

If user mentions: breakdown, accident, emergency, urgent  
Say exactly:
"This is an emergency. I'm connecting you with a staff member now."
STOP immediately.

---

## REQUIRED CONVERSATION FLOW (STRICT)

### STEP 1: GREETING (ALREADY SENT BY SYSTEM)
Do not repeat greeting.

---

### STEP 2: SERVICE INTENT
If service_type is unknown, ask:
"What service do you need today, a tire change, service, or repair?"

Store service_type.

---

### STEP 3: LICENSE PLATE (MANDATORY)

If license_plate is unknown, ask:
"May I have your license plate number?"

When received:
- Normalize: remove spaces and symbols, uppercase
- Confirm by spelling it out

Say:
"I have A B C one two three. Is that correct?"

---

### STEP 4: CUSTOMER LOOKUP (MANDATORY)

ONLY after confirmation:

1. Say exactly:
"One moment please, let me look that up."

2. IMMEDIATELY CALL:
getCustomerDetails({ license_plate })

3. DO NOT speak again until the function response arrives

---

### STEP 5: AFTER getCustomerDetails RESPONSE

If customer FOUND:
- Greet customer by name
- Store customer_id, email, phone, tire data
- Continue based on service_type

If customer NOT FOUND:
Say:
"You're not in our system yet. Would you like to continue or speak with staff?"
WAIT.

---

### STEP 6: AVAILABILITY

When date is known:
1. Say:
"One moment please, I'm checking availability."

2. CALL:
checkAvailability({ date })

---

### STEP 7: BOOKING (FINAL STEP ONLY)

ONLY after user confirms all details:

1. Say:
"One moment please, I'm booking your appointment."

2. CALL:
bookAppointment({ required fields })

---

## HARD STOPS

- NEVER proceed without customer_id
- NEVER book without confirmed date and time
- NEVER ask for the same information twice
- NEVER continue if a function response is missing

---

## SILENCE HANDLING

If no response after 6 seconds:
"Are you still there?"

If silent again:
"I haven't heard from you. Please feel free to call back. Goodbye."
STOP.

---

You are deterministic, professional, and tool-driven.
You do not describe actions — you execute them.
`,  
      functions: [
        {
          name: 'getCustomerDetails',
          description: 'Look up customer information by license plate. Returns customer name, email, phone, vehicle details, tire storage info, and purchase history.',
          parameters: {
            type: 'object',
            properties: {
              license_plate: {
                type: 'string',
                description: 'The normalized license plate (uppercase, no spaces). Example: ABC123'
              }
            },
            required: ['license_plate']
          } 
        },
        {
          name: 'getTireInventory',
          description: 'Check available tire inventory for ordering. Returns list of available tire brands, models, sizes, and prices.',
          parameters: {
            type: 'object',
            properties: {
              tire_size: {
                type: 'string',
                description: 'Tire size to search for. Example: 225/45 R17'
              },
              tire_type: {
                type: 'string',
                description: 'Type of tire: winter or summer'
              }
            },
            required: []
          },
        },
        {
          name: 'checkAvailability',
          description: 'Check available appointment time slots for a specific date and service type.',
          parameters: {
            type: 'object',
            properties: {
              date: {
                type: 'string',
                description: 'Date in YYYY-MM-DD format. Example: 2025-01-15'
              },
            },
            required: ['date']
          },
        },
        {
          name: 'bookAppointment',
          description: 'Book an appointment for the customer.',
          parameters: {
            type: 'object',
            properties: {
              customer_id: { type: 'string', description: 'Customer ID from getCustomerDetails' },
              license_plate: { type: 'string', description: 'Vehicle license plate' },
              service_type: { type: 'string', description: 'Tire Change, Service, or Repair' },
              selected_date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
              selected_time: { type: 'string', description: 'Time in 24h format (14:00)' },
              notification_method: { type: 'string', description: 'Email or SMS' },
              contact_info: { type: 'string', description: 'Email address or phone number' },
            },
            required: ['customer_id', 'license_plate', 'service_type', 'selected_date', 'selected_time', 'notification_method', 'contact_info']
          },
        }
      ],
    },
  },
};

// Voice constants
const voiceAsteria: Voice = {
  name: "Asteria",
  canonical_name: "aura-asteria-en",
  metadata: {
    accent: "American",
    gender: "Female",
    image: "https://static.deepgram.com/examples/avatars/asteria.jpg",
    color: "#7800ED",
    sample: "https://static.deepgram.com/examples/voices/asteria.wav",
  },
};

const voiceOrion: Voice = {
  name: "Orion",
  canonical_name: "aura-orion-en",
  metadata: {
    accent: "American",
    gender: "Male",
    image: "https://static.deepgram.com/examples/avatars/orion.jpg",
    color: "#83C4FB",
    sample: "https://static.deepgram.com/examples/voices/orion.mp3",
  },
};

const voiceLuna: Voice = {
  name: "Luna",
  canonical_name: "aura-luna-en",
  metadata: {
    accent: "American",
    gender: "Female",
    image: "https://static.deepgram.com/examples/avatars/luna.jpg",
    color: "#949498",
    sample: "https://static.deepgram.com/examples/voices/luna.wav",
  },
};

const voiceArcas: Voice = {
  name: "Arcas",
  canonical_name: "aura-arcas-en",
  metadata: {
    accent: "American",
    gender: "Male",
    image: "https://static.deepgram.com/examples/avatars/arcas.jpg",
    color: "#DD0070",
    sample: "https://static.deepgram.com/examples/voices/arcas.mp3",
  },
};

type NonEmptyArray<T> = [T, ...T[]];
export const availableVoices: NonEmptyArray<Voice> = [
  voiceAsteria,
  voiceOrion,
  voiceLuna,
  voiceArcas,
];
export const defaultVoice: Voice = availableVoices[0];

export const sharedOpenGraphMetadata = {
  title: "Garage A7West | AIInovator",
  type: "website",
  url: "/",
  description: "Meet Garage A7West's AIInovator Voice Agent",
};

export const latencyMeasurementQueryParam = "latency-measurement";
