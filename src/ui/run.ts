import { runPython } from '../engine/python'
import { runR } from '../engine/r'
import type { Job, Lang } from '../engine/types'

export const run = (lang: Lang, job: Job) => (lang === 'py' ? runPython(job) : runR(job))
