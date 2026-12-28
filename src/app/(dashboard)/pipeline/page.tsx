import { getLeadStages, getLeads } from "@/actions/leads";
import { getContactsForSelect } from "@/actions/contacts-select";
import { PipelineClient } from "./pipeline-client";

export default async function PipelinePage() {
  const [stages, leads, contacts] = await Promise.all([
    getLeadStages(),
    getLeads(),
    getContactsForSelect(),
  ]);

  return <PipelineClient stages={stages} leads={leads} contacts={contacts} />;
}