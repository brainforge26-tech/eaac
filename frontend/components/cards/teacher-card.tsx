import { Award, BookOpen } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { initials } from '@/lib/format'
import type { Teacher } from '@/types'

export function TeacherCard({ teacher }: { teacher: Teacher }) {
  return (
    <Card className="group h-full rounded-2xl border border-[#E5E7EB] bg-white text-center shadow-[0_4px_20px_rgba(1,15,63,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(1,15,63,0.12)]">
      <CardContent className="flex flex-col items-center gap-2 p-3 sm:p-5">
        <Avatar className="size-14 sm:size-20 ring-2 ring-primary/10 ring-offset-2 ring-offset-card">
          <AvatarImage src={teacher.avatar || '/placeholder.svg'} alt={teacher.name} />
          <AvatarFallback className="text-xs sm:text-base font-bold">{initials(teacher.name)}</AvatarFallback>
        </Avatar>

        <div className="flex flex-col gap-1 min-h-[2.4rem] justify-center">
          <h3 className="font-display text-xs sm:text-base font-bold text-foreground line-clamp-1 leading-tight">{teacher.name}</h3>
          <Badge variant="secondary" className="mx-auto rounded-full border-[#146373]/20 bg-[#EAF2F4] text-[#0F5D73] text-[10px] sm:text-xs px-2 py-0.5 max-w-[110px] truncate">
            {teacher.subject}
          </Badge>
        </div>

        <p className="hidden sm:line-clamp-2 text-xs leading-relaxed text-muted-foreground">{teacher.bio}</p>

        <div className="mt-auto flex w-full items-center justify-around border-t pt-2 text-[10px] sm:text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Award className="size-3 text-primary shrink-0" />
            {teacher.experienceYears}+ yrs
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="size-3 text-primary shrink-0" />
            {teacher.courseIds.length} courses
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
