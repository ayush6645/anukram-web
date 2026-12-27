import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { Button } from "~/components/common/Button";
import { Page } from "~/components/layout/Page";
import { SettingsPart } from "~/features/account/SettingsPart";
import { StudyChoices } from "~/features/account/StudyChoices";
import { useUser } from "~/hooks/useUser";
import accountService from "~/services/accountService";
import { wish } from "~/utils/wish";

export default function Settings() {
  const { data: user } = useUser();
  const navigate = useNavigate();
  const signOut = useMutation({
    mutationFn: accountService.signOut,
    onSuccess: () => {
      wish.clear();
      return navigate("/");
    }
  });

  return (
    <Page narrow title="Settings">
      <h1 className="page-title">Settings</h1>
      <SettingsPart title="Profile">
        <dl>
          <dt>Name</dt>
          <dd>{user?.name}</dd>
          <dt>Email</dt>
          <dd>{user?.email}</dd>
        </dl>
      </SettingsPart>
      <SettingsPart title="Study">
        <StudyChoices />
      </SettingsPart>
      <SettingsPart title="Help">
        <p className="row">
          <Link to="/settings/help">Common questions</Link>
          <Link to="/settings/privacy">Privacy and terms</Link>
        </p>
      </SettingsPart>
      <SettingsPart title="Leave">
        <Button look="plain" busy={signOut.isPending} busyWords="Signing out" onClick={() => signOut.mutate()}>
          Sign out
        </Button>
      </SettingsPart>
    </Page>
  );
}
