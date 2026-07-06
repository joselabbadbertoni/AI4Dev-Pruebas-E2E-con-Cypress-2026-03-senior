/**
 * Reset + seed determinista para las pruebas E2E.
 *
 * - Limpia toda la base de datos en orden seguro de claves foráneas.
 * - Re-crea el estado conocido que consumen los escenarios de Tests.md.
 * - Usa @faker-js/faker con SEMILLA FIJA para rellenar campos no críticos
 *   (email, teléfono, dirección, educación, experiencia) con datos realistas
 *   pero reproducibles. Los NOMBRES de candidatos, posiciones y fases se
 *   mantienen fijos porque son parte del lenguaje del dominio y de las aserciones.
 *
 * Se ejecuta antes de cada test (cy.task('db:reset')) para garantizar que
 * cada prueba corre aislada y en cualquier orden.
 */
import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

// Semilla fija -> datos "aleatorios" pero deterministas entre ejecuciones.
faker.seed(20260705);

async function cleanDatabase() {
  // TRUNCATE ... RESTART IDENTITY CASCADE limpia todo y REINICIA los
  // autoincrementos, de modo que los ids (posición, fases, candidatos)
  // vuelven a empezar en 1 en cada ejecución -> estado 100% reproducible.
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE ' +
      '"Interview","Application","InterviewStep","InterviewType","Employee",' +
      '"Resume","WorkExperience","Education","Candidate","Position",' +
      '"InterviewFlow","Company" RESTART IDENTITY CASCADE;'
  );
}

/** Factory: campos realistas y reproducibles para un candidato. */
function candidateProfile(firstName: string, lastName: string, email: string) {
  return {
    firstName,
    lastName,
    email,
    phone: faker.string.numeric(10),
    address: faker.location.streetAddress(),
    educations: {
      create: [
        {
          institution: faker.company.name(),
          title: faker.person.jobArea() + ' Degree',
          startDate: faker.date.past({ years: 8 }),
          endDate: faker.date.past({ years: 4 }),
        },
      ],
    },
    workExperiences: {
      create: [
        {
          company: faker.company.name(),
          position: faker.person.jobTitle(),
          description: faker.lorem.sentence(),
          startDate: faker.date.past({ years: 4 }),
          endDate: faker.date.past({ years: 1 }),
        },
      ],
    },
    resumes: {
      create: [
        {
          filePath: `/resumes/${firstName.toLowerCase()}_${lastName.toLowerCase()}.pdf`,
          fileType: 'application/pdf',
          uploadDate: faker.date.recent(),
        },
      ],
    },
  };
}

async function main() {
  await cleanDatabase();

  const company = await prisma.company.create({ data: { name: 'LTI' } });

  const interviewFlow1 = await prisma.interviewFlow.create({
    data: { description: 'Standard development interview process' },
  });
  const interviewFlow2 = await prisma.interviewFlow.create({
    data: { description: 'Data science interview process' },
  });

  const position1 = await prisma.position.create({
    data: {
      title: 'Senior Full-Stack Engineer',
      description: 'Develop and maintain software applications.',
      status: 'Open',
      isVisible: true,
      location: 'Remote',
      jobDescription: 'Full-stack development',
      companyId: company.id,
      interviewFlowId: interviewFlow1.id,
      salaryMin: 50000,
      salaryMax: 80000,
      employmentType: 'Full-time',
      benefits: 'Health insurance, 401k, Paid time off',
      contactInfo: 'hr@lti.com',
      requirements: '3+ years of experience in software development, knowledge in React and Node.js',
      responsibilities: 'Develop, test, and maintain software solutions.',
      companyDescription: 'LTI is a leading HR solutions provider.',
      applicationDeadline: new Date('2024-12-31'),
    },
  });

  await prisma.position.create({
    data: {
      title: 'Data Scientist',
      description: 'Analyze and interpret complex data.',
      status: 'Open',
      isVisible: true,
      location: 'Remote',
      jobDescription: 'Data analysis and machine learning',
      companyId: company.id,
      interviewFlowId: interviewFlow2.id,
      salaryMin: 60000,
      salaryMax: 90000,
      employmentType: 'Full-time',
      benefits: 'Health insurance, 401k, Paid time off, Stock options',
      contactInfo: 'hr@lti.com',
      requirements: 'Master degree in Data Science or related field, proficiency in Python and R',
      responsibilities: 'Analyze data sets to derive business insights and develop predictive models.',
      companyDescription: 'LTI is a leading HR solutions provider.',
      applicationDeadline: new Date('2024-12-31'),
    },
  });

  // Candidatos del dominio (nombres fijos; el resto lo genera el factory).
  const candidate1 = await prisma.candidate.create({
    data: candidateProfile('John', 'Doe', 'john.doe@gmail.com'),
  });
  const candidate2 = await prisma.candidate.create({
    data: candidateProfile('Jane', 'Smith', 'jane.smith@gmail.com'),
  });
  const candidate3 = await prisma.candidate.create({
    data: candidateProfile('Carlos', 'García', 'carlos.garcia@example.com'),
  });

  const interviewType1 = await prisma.interviewType.create({
    data: { name: 'HR Interview', description: 'Assess overall fit' },
  });
  const interviewType2 = await prisma.interviewType.create({
    data: { name: 'Technical Interview', description: 'Assess technical skills' },
  });
  const interviewType3 = await prisma.interviewType.create({
    data: { name: 'Hiring manager interview', description: 'Assess cultural fit' },
  });

  // Fases del proceso de contratación (columnas del tablero).
  const stepInitialScreening = await prisma.interviewStep.create({
    data: { interviewFlowId: interviewFlow1.id, interviewTypeId: interviewType1.id, name: 'Initial Screening', orderIndex: 1 },
  });
  const stepTechnical = await prisma.interviewStep.create({
    data: { interviewFlowId: interviewFlow1.id, interviewTypeId: interviewType2.id, name: 'Technical Interview', orderIndex: 2 },
  });
  await prisma.interviewStep.create({
    data: { interviewFlowId: interviewFlow1.id, interviewTypeId: interviewType3.id, name: 'Manager Interview', orderIndex: 3 },
  });

  const employee1 = await prisma.employee.create({
    data: { companyId: company.id, name: 'Alice Johnson', email: 'alice.johnson@lti.com', role: 'Interviewer' },
  });

  // Aplicaciones -> ubican a cada candidato en su fase inicial del tablero.
  const application1 = await prisma.application.create({
    data: { positionId: position1.id, candidateId: candidate1.id, applicationDate: new Date(), currentInterviewStep: stepTechnical.id },
  });
  const application3 = await prisma.application.create({
    data: { positionId: position1.id, candidateId: candidate2.id, applicationDate: new Date(), currentInterviewStep: stepTechnical.id },
  });
  await prisma.application.create({
    data: { positionId: position1.id, candidateId: candidate3.id, applicationDate: new Date(), currentInterviewStep: stepInitialScreening.id },
  });

  // Entrevistas -> alimentan el averageScore que pinta el rating de la tarjeta.
  await prisma.interview.createMany({
    data: [
      { applicationId: application1.id, interviewStepId: stepInitialScreening.id, employeeId: employee1.id, interviewDate: new Date(), result: 'Passed', score: 5, notes: 'Good technical skills' },
      { applicationId: application3.id, interviewStepId: stepInitialScreening.id, employeeId: employee1.id, interviewDate: new Date(), result: 'Passed', score: 4, notes: 'Good technical skills' },
    ],
  });
}

main()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('E2E_RESET_SEED_OK');
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
