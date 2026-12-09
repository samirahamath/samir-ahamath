<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Private-Network: true');
if ($_SERVER['REQUEST_METHOD']==='OPTIONS') exit;
$name = preg_replace('/[^a-z0-9-]/','',$_GET['name'] ?? '');
$data = file_get_contents('php://input');
if (!$name || !preg_match('#^data:image/jpeg;base64,#',$data)) { http_response_code(400); exit('bad'); }
@mkdir(__DIR__.'/src/project',0777,true);
file_put_contents(__DIR__."/src/project/$name.jpg", base64_decode(substr($data,23)));
echo 'ok';
