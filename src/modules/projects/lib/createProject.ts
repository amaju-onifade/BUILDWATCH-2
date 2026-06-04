import { prisma } from '@/lib/db'
import { ok, err, type Result } from '@/lib/result'
import { NIGERIAN_RESIDENTIAL_TEMPLATE } from './templates'
import { getSubscriptionStatus } from '@/modules/payments/lib/getSubscriptionStatus'

interface CreateProjectInput {
  ownerId: string
  name: string
  location: string
  buildType: string
  totalBudget: number
  currency: string
  startDate: Date
}

export async function createProject(input: CreateProjectInput): Promise<Result<{ projectId: string }>> {
  // 1. Check subscription
  const subStatus = await getSubscriptionStatus(input.ownerId)
  if (subStatus.isLocked) {
    return err('Your subscription has expired. Please upgrade to create new projects.', 'PAYMENT_REQUIRED')
  }

  try {
    const project = await prisma.$transaction(async (tx) => {
      // 2. Create the project
      const newProject = await tx.project.create({
        data: {
          ownerId: input.ownerId,
          name: input.name,
          location: input.location,
          buildType: input.buildType,
          totalBudget: input.totalBudget,
          currency: input.currency,
          startDate: input.startDate,
        },
      })

      // 3. Inject milestones from template
      await tx.milestone.createMany({
        data: NIGERIAN_RESIDENTIAL_TEMPLATE.map((m) => ({
          projectId: newProject.id,
          name: m.name,
          order: m.order,
          plannedCostTotal: 0, // Expected to be set by owner later during setup
          paymentScheduleType: 'single',
          currency: input.currency,
          status: m.order === 1 ? 'in_progress' : 'pending',
          startDate: m.order === 1 ? input.startDate : null,
        })),
      })

      // 4. Create Audit Event
      await tx.auditEvent.create({
        data: {
          eventType: 'PROJECT_CREATED',
          actorId: input.ownerId,
          resourceId: newProject.id,
          resourceType: 'project',
          projectId: newProject.id,
        },
      })

      return newProject
    })

    return ok({ projectId: project.id })
  } catch (error) {
    return err('Failed to create project. Please try again.', 'DATABASE_ERROR')
  }
}
