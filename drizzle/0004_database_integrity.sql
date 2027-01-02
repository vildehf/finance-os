CREATE UNIQUE INDEX "budgets_month_unique" ON "budgets" USING btree ("month");--> statement-breakpoint
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_month_check" CHECK (isfinite("budgets"."month") AND EXTRACT(DAY FROM "budgets"."month") = 1);--> statement-breakpoint
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_amounts_check" CHECK ("budgets"."revenue" >= 0
        AND "budgets"."revenue" < 'Infinity'::numeric
        AND "budgets"."expenses" >= 0
        AND "budgets"."expenses" < 'Infinity'::numeric);--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_type_check" CHECK ("transactions"."type" IN ('revenue', 'expense'));--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_amount_check" CHECK ("transactions"."amount" > 0 AND "transactions"."amount" < 'Infinity'::numeric);