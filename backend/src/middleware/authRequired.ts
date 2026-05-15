import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export function authRequired(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null
  if (!token) return res.status(401).json({ error: 'Missing token' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as any
    req.userId = payload.sub
    req.userRole = payload.role
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string
    userRole?: string
  }
}

