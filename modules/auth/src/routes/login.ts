import { FastifyRequest, FastifyReply } from 'fastify'
import { compareSync } from 'bcryptjs'
import { sign } from 'jsonwebtoken'
import { getPrismaClient } from '@nucleocms/core'

interface LoginBody {
  email: string
  password: string
}

export async function handler(
  request: FastifyRequest<{ Body: LoginBody }>,
  reply: FastifyReply
) {
  const { email, password } = request.body
  
  if (!email || !password) {
    return reply.code(400).send({
      error: 'Email and password required'
    })
  }
  
  const db = getPrismaClient()
  
  // Find user
  const user = await db.user.findUnique({
    where: { email }
  })
  
  if (!user) {
    return reply.code(401).send({
      error: 'Invalid credentials'
    })
  }
  
  // Verify password
  const valid = compareSync(password, user.passwordHash)
  
  if (!valid) {
    return reply.code(401).send({
      error: 'Invalid credentials'
    })
  }
  
  // Generate JWT
  const token = sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '7d' }
  )
  
  return reply.send({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      isAdmin: user.isAdmin
    }
  })
}
