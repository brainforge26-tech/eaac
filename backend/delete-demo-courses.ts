import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Fetching courses...');
  const courses = await prisma.course.findMany({
    select: { id: true, title: true }
  });
  console.log('Courses:', courses);

  const demoTitles = ['English', 'Web Development Bootcamp'];

  for (const course of courses) {
    if (demoTitles.includes(course.title)) {
      console.log(`Deleting relations for demo course: ${course.title} (${course.id})`);
      
      // Delete Enrollments
      const delEnrollments = await prisma.enrollment.deleteMany({
        where: { courseId: course.id }
      });
      console.log(`- Deleted ${delEnrollments.count} enrollments`);

      // Delete Reviews (the standard ones)
      const delReviews = await prisma.review.deleteMany({
        where: { courseId: course.id }
      });
      console.log(`- Deleted ${delReviews.count} reviews`);

      // Now delete the course itself
      await prisma.course.delete({
        where: { id: course.id }
      });
      console.log(`Successfully deleted course: ${course.title}`);
    }
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
