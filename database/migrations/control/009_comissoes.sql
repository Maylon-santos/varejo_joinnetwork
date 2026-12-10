-- Remuneração tem autorização própria. Nenhum cargo não administrativo é liberado implicitamente.
UPDATE access_roles SET permissoes=permissoes || '["comissoes:ler","comissoes:gerenciar","comissoes:aprovar","comissoes:dp","comissoes:pagar"]'::jsonb WHERE role='Admin';
CREATE FUNCTION permissoes_comissoes_admin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.role='Admin' THEN NEW.permissoes=NEW.permissoes || '["comissoes:ler","comissoes:gerenciar","comissoes:aprovar","comissoes:dp","comissoes:pagar"]'::jsonb; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER comissoes_perfil_admin BEFORE INSERT ON access_roles FOR EACH ROW EXECUTE FUNCTION permissoes_comissoes_admin();
