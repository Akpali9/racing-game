'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function SignUpSuccess() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center mb-4">
            <h1 className="text-4xl font-bold text-white mb-2">🏎️ SPEED RACING</h1>
            <p className="text-cyan-400">Welcome to the racing world!</p>
          </div>
          <Card className="bg-slate-800 border-cyan-500/30">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="text-6xl">✓</div>
              </div>
              <CardTitle className="text-2xl text-white">Account Created!</CardTitle>
              <CardDescription className="text-slate-400 mt-2">
                Your account has been successfully created
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 text-center">
                <p className="text-sm text-slate-300">
                  Please check your email to verify your account before logging in.
                </p>
                <p className="text-xs text-slate-500">
                  Once verified, you&apos;ll be able to start racing with us!
                </p>
                <Link href="/auth/login">
                  <Button className="w-full bg-cyan-600 hover:bg-cyan-700">
                    Go to Login
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
