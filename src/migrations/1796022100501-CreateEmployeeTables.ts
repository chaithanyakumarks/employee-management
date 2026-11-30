import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateEmployeeTables1796022100501 implements MigrationInterface {
    name = 'CreateEmployeeTables1796022100501'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "employee" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "email" character varying NOT NULL, "department" character varying NOT NULL, "employmentStatus" "public"."employee_employmentstatus_enum" NOT NULL DEFAULT 'Internship', "role" "public"."employee_role_enum" NOT NULL DEFAULT 'EMPLOYEE', "employeeId" character varying(20) NOT NULL, "joiningDate" TIMESTAMP NOT NULL DEFAULT now(), "password" character varying NOT NULL, CONSTRAINT "UQ_817d1d427138772d47eca048855" UNIQUE ("email"), CONSTRAINT "UQ_cd21151b14974c7a24e8c24df28" UNIQUE ("employeeId"), CONSTRAINT "PK_3c2bc72f03fd5abbbc5ac169498" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "employee"`);
    }

}
