-- Add preferred_language column to user table
ALTER TABLE "user" ADD COLUMN "preferred_language" VARCHAR(5) NOT NULL DEFAULT 'en';

-- Create index for language queries (optional but recommended for performance)
CREATE INDEX IF NOT EXISTS "index_user_preferred_language" ON "user"("preferred_language");
