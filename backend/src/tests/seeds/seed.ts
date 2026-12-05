import bcrypt from "bcrypt";
import { prisma } from "../../config/prisma.js";

const PASSWORD_SALT_ROUNDS = 12;

const ids = {
  admin: "10000000-0000-4000-8000-000000000001",
  developer: "10000000-0000-4000-8000-000000000002",
  designer: "10000000-0000-4000-8000-000000000003",
  qa: "10000000-0000-4000-8000-000000000004",
  apiService: "20000000-0000-4000-8000-000000000001",
  dashboardService: "20000000-0000-4000-8000-000000000002",
  notificationsService: "20000000-0000-4000-8000-000000000003",
  authTask: "30000000-0000-4000-8000-000000000001",
  dashboardTask: "30000000-0000-4000-8000-000000000002",
  cacheTask: "30000000-0000-4000-8000-000000000003",
  docsTask: "30000000-0000-4000-8000-000000000004",
  authNote: "40000000-0000-4000-8000-000000000001",
  dashboardNote: "40000000-0000-4000-8000-000000000002",
  cacheNote: "40000000-0000-4000-8000-000000000003",
  adminNote: "40000000-0000-4000-8000-000000000004",
};

const seed = async () => {
  const adminPasswordHash = await bcrypt.hash("1234567", PASSWORD_SALT_ROUNDS);
  const defaultPasswordHash = await bcrypt.hash("12345678", PASSWORD_SALT_ROUNDS);

  await prisma.$transaction(async (transaction) => {
    const admin = await transaction.user.upsert({
      where: { email: "admin@gmail.com" },
      update: {
        name: "Admin",
        role: "ADMIN",
        passwordHash: adminPasswordHash,
      },
      create: {
        id: ids.admin,
        name: "Admin",
        email: "admin@gmail.com",
        passwordHash: adminPasswordHash,
        role: "ADMIN",
      },
    });

    const developer = await transaction.user.upsert({
      where: { email: "developer@gmail.com" },
      update: {
        name: "Alex Developer",
        role: "DEVELOPER",
        passwordHash: defaultPasswordHash,
      },
      create: {
        id: ids.developer,
        name: "Alex Developer",
        email: "developer@gmail.com",
        passwordHash: defaultPasswordHash,
        role: "DEVELOPER",
      },
    });

    const designer = await transaction.user.upsert({
      where: { email: "designer@gmail.com" },
      update: {
        name: "Sam Designer",
        role: "DESIGNER",
        passwordHash: defaultPasswordHash,
      },
      create: {
        id: ids.designer,
        name: "Sam Designer",
        email: "designer@gmail.com",
        passwordHash: defaultPasswordHash,
        role: "DESIGNER",
      },
    });

    const qa = await transaction.user.upsert({
      where: { email: "qa@gmail.com" },
      update: {
        name: "Taylor QA",
        role: "QA",
        passwordHash: defaultPasswordHash,
      },
      create: {
        id: ids.qa,
        name: "Taylor QA",
        email: "qa@gmail.com",
        passwordHash: defaultPasswordHash,
        role: "QA",
      },
    });

    const services = [
      {
        id: ids.apiService,
        title: "API de autenticação e usuários",
        description:
          "Implementação e manutenção dos fluxos de autenticação, autorização e gerenciamento de usuários.",
        status: "IN_PROGRESS",
        ownerId: admin.id,
        visibleTo: ["DEVELOPER", "QA"],
      },
      {
        id: ids.dashboardService,
        title: "Dashboard e experiência do usuário",
        description:
          "Construção da interface principal, indicadores e componentes responsivos do painel.",
        status: "PENDING",
        ownerId: admin.id,
        visibleTo: ["DEVELOPER", "DESIGNER"],
      },
      {
        id: ids.notificationsService,
        title: "Central de notificações",
        description:
          "Fluxo de notificações, atualização de status e integração com o cache.",
        status: "COMPLETED",
        ownerId: admin.id,
        visibleTo: ["DEVELOPER", "QA"],
      },
    ] as const;

    for (const service of services) {
      await transaction.service.upsert({
        where: { id: service.id },
        update: {
          title: service.title,
          description: service.description,
          status: service.status,
          ownerId: service.ownerId,
        },
        create: {
          id: service.id,
          title: service.title,
          description: service.description,
          status: service.status,
          ownerId: service.ownerId,
        },
      });

      await transaction.serviceVisibility.deleteMany({
        where: { serviceId: service.id },
      });

      await transaction.serviceVisibility.createMany({
        data: service.visibleTo.map((role) => ({
          serviceId: service.id,
          role,
        })),
      });
    }

    const now = new Date();
    const addDays = (days: number) => {
      const date = new Date(now);
      date.setDate(date.getDate() + days);
      return date;
    };

    const tasks = [
      {
        id: ids.authTask,
        serviceId: ids.apiService,
        title: "Finalizar fluxo de autenticação JWT",
        description:
          "Revisar login, geração do token, expiração e respostas de erro para credenciais inválidas.",
        status: "IN_PROGRESS",
        creatorId: admin.id,
        assignedToId: developer.id,
        deliveryDate: addDays(3),
        observations: "Validar também o comportamento quando o token estiver expirado.",
        roles: ["DEVELOPER", "QA"],
      },
      {
        id: ids.dashboardTask,
        serviceId: ids.dashboardService,
        title: "Criar estrutura inicial do dashboard",
        description:
          "Montar a hierarquia visual, navegação lateral e organização dos cards de indicadores.",
        status: "PENDING",
        creatorId: admin.id,
        assignedToId: designer.id,
        deliveryDate: addDays(7),
        observations: "Priorizar layout responsivo para desktop e tablet.",
        roles: ["DEVELOPER", "DESIGNER"],
      },
      {
        id: ids.cacheTask,
        serviceId: ids.apiService,
        title: "Investigar invalidação do cache Redis",
        description:
          "Conferir se as alterações em serviços e tarefas invalidam corretamente os dados do dashboard.",
        status: "BLOCKED",
        creatorId: ids.admin,
        assignedToId: ids.developer,
        deliveryDate: addDays(1),
        observations: "Aguardando confirmação dos cenários de teste de integração.",
        roles: ["DEVELOPER", "QA"],
      },
      {
        id: ids.docsTask,
        serviceId: ids.notificationsService,
        title: "Documentar os endpoints de notificações",
        description:
          "Registrar rotas, parâmetros, exemplos de resposta e regras de acesso do módulo.",
        status: "COMPLETED",
        creatorId: admin.id,
        assignedToId: qa.id,
        deliveryDate: addDays(-2),
        observations: "Documentação inicial revisada.",
        roles: ["DEVELOPER", "QA"],
      },
    ] as const;

    for (const task of tasks) {
      const { roles, ...taskData } = task;

      await transaction.task.upsert({
        where: { id: task.id },
        update: taskData,
        create: taskData,
      });

      await transaction.taskVisibility.deleteMany({
        where: { taskId: task.id },
      });

      await transaction.taskVisibility.createMany({
        data: roles.map((role) => ({
          taskId: task.id,
          role,
        })),
      });
    }

    const notes = [
      {
        id: ids.authNote,
        title: "Pontos de atenção no login",
        content:
          "Conferir a expiração do JWT e manter a mesma resposta para e-mail inexistente e senha incorreta, evitando revelar se uma conta está cadastrada.",
        entityId: ids.apiService,
        entityTable: "services",
        userId: admin.id,
      },
      {
        id: ids.dashboardNote,
        title: "Referência visual do dashboard",
        content:
          "Manter os indicadores mais importantes no início da página. Os cards devem continuar legíveis em telas menores e não depender apenas de cores para comunicar status.",
        entityId: ids.dashboardTask,
        entityTable: "tasks",
        userId: admin.id,
      },
      {
        id: ids.cacheNote,
        title: "Checklist de cache",
        content:
          "Testar criação, atualização e exclusão de serviços e tarefas. Depois de cada operação, consultar o dashboard novamente e verificar se os dados antigos não permanecem em cache.",
        entityId: ids.cacheTask,
        entityTable: "tasks",
        userId: admin.id,
      },
      {
        id: ids.adminNote,
        title: "Conta administrativa de desenvolvimento",
        content:
          "Conta criada pelas seeds para acessar o frontend durante o desenvolvimento. Trocar a senha antes de utilizar qualquer ambiente compartilhado ou de produção.",
        entityId: admin.id,
        entityTable: "users",
        userId: admin.id,
      },
    ] as const;

    for (const note of notes) {
      await transaction.note.upsert({
        where: { id: note.id },
        update: {
          title: note.title,
          content: note.content,
          entityId: note.entityId,
          entityTable: note.entityTable,
          userId: note.userId,
        },
        create: note,
      });
    }
  });

  console.log("Database seed completed successfully.");
  console.log("Admin login: admin@gmail.com / 1234567");
  console.log("Other seeded users: developer@gmail.com, designer@gmail.com, qa@gmail.com");
  console.log("Password for the other users: 12345678");
};

seed()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
